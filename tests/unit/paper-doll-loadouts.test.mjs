import assert from "node:assert/strict";
import test from "node:test";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { projectState } from "../../app/domain/projection.ts";
import { validateCrawlerTimeline } from "../../app/domain/validation.ts";
import { executeLoadoutCommand } from "../../src/application/crawler-actions.ts";
import {
  deriveCanonBaselineSlots,
  deriveCompanionEquipmentPresentation,
  deriveEquipmentPresentation,
  deriveStatMaxLoadoutSlots,
  evaluateLoadoutPresets,
  LOADOUT_STORAGE_KEY,
  loadCustomLoadouts,
  matchesEquipmentSlot,
  saveCustomLoadouts,
} from "../../src/features/inventory/public.ts";

test("executeLoadoutCommand applies multi-slot equip and unequip atomically while keeping history immutable", () => {
  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const beforeLive = projectState(compiledTimeline, maxSeq);
  const historicalSeq = 40;
  const beforeHistorical = projectState(compiledTimeline, historicalSeq);

  const result = executeLoadoutCommand(
    compiledTimeline,
    {
      NECK: "inst-f1-nightgaunt-cloak",
      RING: "inst-f1-silver-ring-plus-2-con",
      FACE: null,
      HEAD: null,
    },
    "Constitution Alt",
    () => "evt-test-loadout",
  );

  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(validateCrawlerTimeline(result.document).valid, true);
  assert.match(result.message, /Constitution Alt/);
  assert.match(result.message, /3 slots updated/);

  assert.deepEqual(projectState(result.document, historicalSeq), beforeHistorical);

  const afterLive = projectState(result.document, result.event.sequence);
  assert.equal(afterLive.equippedSlots.NECK, "inst-f1-nightgaunt-cloak");
  assert.equal(afterLive.equippedSlots.RING, "inst-f1-silver-ring-plus-2-con");
  assert.equal(afterLive.equippedSlots.HEAD, null);
  assert.equal(beforeLive.equippedSlots.HEAD, "inst-f5-kerchief-disorder");
});

test("executeLoadoutCommand aborts atomically on invalid item or unmet requirements and rejects no-op", () => {
  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const liveState = projectState(compiledTimeline, maxSeq);

  const noop = executeLoadoutCommand(compiledTimeline, liveState.equippedSlots, "Same");
  assert.deepEqual(noop, { ok: false, error: "Loadout already matches equipped gear." });

  const missing = executeLoadoutCommand(compiledTimeline, {
    HEAD: null,
    RING: "inst-does-not-exist",
  });
  assert.equal(missing.ok, false);

  const restrictedDoc = {
    ...compiledTimeline,
    events: [
      ...compiledTimeline.events,
      {
        id: "evt-test-high-req",
        sequence: maxSeq + 1,
        type: "ItemAcquired",
        position: { ...compiledTimeline.events.at(-1).position },
        summary: "Test-only high requirement helm",
        evidence: compiledTimeline.events.at(-1).evidence,
        item: {
          instanceId: "inst-test-high-req-helm",
          name: "Titan Helm",
          category: "equipment",
          slot: "HEAD",
          quantity: 1,
          requirements: { Strength: 9999 },
        },
      },
    ],
  };

  const unmet = executeLoadoutCommand(restrictedDoc, {
    NECK: "inst-f1-nightgaunt-cloak",
    HEAD: "inst-test-high-req-helm",
  });
  assert.deepEqual(unmet, { ok: false, error: "Cannot equip: requirements not met." });
});

test("deriveCanonBaselineSlots ignores user-runtime events and deriveStatMaxLoadoutSlots finds higher-stat gear", () => {
  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const liveState = projectState(compiledTimeline, maxSeq);

  const swapped = executeLoadoutCommand(
    compiledTimeline,
    { NECK: "inst-f1-nightgaunt-cloak", HEAD: null },
    "Custom Swap",
    () => "evt-runtime-swap",
  );
  assert.equal(swapped.ok, true);
  if (!swapped.ok) return;

  const swappedState = projectState(swapped.document, swapped.event.sequence);
  const canonSlots = deriveCanonBaselineSlots(swapped.document.events, swappedState.equippedSlots);
  assert.equal(canonSlots.HEAD, "inst-f5-kerchief-disorder");
  assert.equal(canonSlots.NECK, "inst-f4-necklace-haute");

  const statMaxSlots = deriveStatMaxLoadoutSlots(
    liveState.inventory,
    liveState.crawler,
    canonSlots,
  );
  assert.equal(statMaxSlots.NECK, "inst-f1-nightgaunt-cloak");
  assert.equal(statMaxSlots.WRISTS, "inst-f1-war-gauntlet");
  assert.equal(statMaxSlots.RING, "inst-f1-silver-ring-plus-2-con");

  const evaluated = evaluateLoadoutPresets({
    customPresets: [
      {
        id: "custom-1",
        name: "My Test Preset",
        slots: { NECK: "inst-f1-nightgaunt-cloak", HEAD: null },
      },
    ],
    canonSlots,
    statMaxSlots,
    equippedSlots: swappedState.equippedSlots,
    inventory: swappedState.inventory,
    crawler: swappedState.crawler,
    isLive: true,
  });

  const baselinePreset = evaluated.find((p) => p.id === "builtin-canon-baseline");
  const statMaxPreset = evaluated.find((p) => p.id === "builtin-stat-max");
  const customPreset = evaluated.find((p) => p.id === "custom-1");
  assert.ok(baselinePreset && statMaxPreset && customPreset);
  assert.equal(baselinePreset.canApply, true);
  assert.equal(customPreset.isActive, true);
  assert.match(statMaxPreset.statDeltaSummary, /Dexterity|Strength/);
});

test("matchesEquipmentSlot normalizes UNDERSHIRT to TORSO and builds humanoid paperDollSlots", () => {
  assert.equal(matchesEquipmentSlot("UNDERSHIRT", "TORSO"), true);
  assert.equal(matchesEquipmentSlot("CHEST", "TORSO"), true);
  assert.equal(matchesEquipmentSlot("HANDS", "WRISTS"), true);
  assert.equal(matchesEquipmentSlot("ANKLES", "FEET"), true);
  assert.equal(matchesEquipmentSlot("HEAD", "TORSO"), false);
  assert.equal(matchesEquipmentSlot("HEAD", "SPECIAL"), true);

  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const liveState = projectState(compiledTimeline, maxSeq);
  const pres = deriveEquipmentPresentation({
    inventory: liveState.inventory.filter((i) => i.owner !== "donut" && i.owner !== "party"),
    equippedSlots: liveState.equippedSlots,
    observations: {},
    crawler: liveState.crawler,
    selectedSlot: "TORSO",
    selectedCandidateId: null,
    isLive: true,
  });

  assert.equal(pres.paperDollSlots.length, 11);
  assert.equal(pres.paperDollSlots.filter((s) => s.side === "left").length, 6);
  assert.equal(pres.paperDollSlots.filter((s) => s.side === "right").length, 5);
  assert.ok(pres.slotCandidates.some((c) => c.instanceId === "inst-f1-trollskin-shirt"));
});

test("deriveCompanionEquipmentPresentation covers Mongo multi-item FANGS history and Donut bag gear", () => {
  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const liveState = projectState(compiledTimeline, maxSeq);
  const mongo = liveState.pets.find((p) => p.petId === "pet-mongo");
  assert.ok(mongo);

  const mongoView = deriveCompanionEquipmentPresentation({
    subject: "mongo",
    pet: mongo,
    inventory: liveState.inventory,
    selectedSlotId: "FANGS",
  });
  assert.equal(mongoView.anatomy, "raptor");
  const fangsSlot = mongoView.slots.find((s) => s.id === "FANGS");
  assert.equal(fangsSlot?.isOccupied, true);
  assert.equal(fangsSlot?.extraCount, 1);
  assert.equal(mongoView.entriesForSelectedSlot.length, 2);

  const mongoBack = deriveCompanionEquipmentPresentation({
    subject: "mongo",
    pet: mongo,
    inventory: liveState.inventory,
    selectedSlotId: "BACK",
  });
  assert.equal(mongoBack.entriesForSelectedSlot[0].name, "Enchanted Mongoliensis Saddle");
  assert.equal(
    mongoBack.entriesForSelectedSlot[0].inventoryItem?.instanceId,
    "inst-f4-mongo-saddle",
  );

  const donutView = deriveCompanionEquipmentPresentation({
    subject: "donut",
    inventory: liveState.inventory,
    selectedSlotId: "FEET",
  });
  assert.equal(donutView.anatomy, "feline");
  const feetSlot = donutView.slots.find((s) => s.id === "FEET");
  assert.equal(feetSlot?.isOccupied, false);
  assert.match(feetSlot?.itemName ?? "", /Enchanted Anklet of the Fallen Oak/);
  assert.equal(donutView.entriesForSelectedSlot.length, 1);
});

test("loadCustomLoadouts and saveCustomLoadouts persist safely via localStorage", () => {
  const store = new Map();
  const prevWindow = globalThis.window;
  globalThis.window = {
    localStorage: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, String(v)),
    },
  };
  try {
    assert.deepEqual(loadCustomLoadouts(), []);
    const preset = {
      id: "custom-ring",
      name: "Ring Swap",
      slots: { RING: "inst-f1-silver-ring-plus-2-con" },
    };
    saveCustomLoadouts([preset]);
    assert.ok(store.has(LOADOUT_STORAGE_KEY));
    assert.deepEqual(loadCustomLoadouts(), [preset]);
  } finally {
    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
  }
});
