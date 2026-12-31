import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import { floor6Events, floor6Snapshots, floor6Timeline, legacyFloor6Quests } from "../../app/domain/fixtures/floor6.ts";
import { projectState, createInitialState, applyEvent, PROJECTION_NEUTRAL_EVENTS } from "../../app/domain/projection.ts";
import { FLOOR_EVENT_TYPES } from "../../app/domain/types/events.ts";
import { validateCrawlerTimeline, validateCrawlerFloor } from "../../app/domain/validation.ts";
import { compareGearStats, checkItemRequirements, getStatBreakdown } from "../../app/domain/stats.ts";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { compileFloorFiles } from "../../app/domain/compiler.ts";
import { getFloorEndSequence } from "../../app/domain/floors.ts";
import { deriveCrawlerPresentation } from "../../src/features/crawler/crawler-presentation.ts";
import { deriveEvidencePresentation } from "../../src/features/timeline/public.ts";

const floor1AuthoredDoc = JSON.parse(fs.readFileSync("data/floors/floor-1.json", "utf8"));
const floor2AuthoredDoc = JSON.parse(fs.readFileSync("data/floors/floor-2.json", "utf8"));

test("initial state does not fabricate unestablished crawler facts while preserving structural defaults", () => {
  const state = createInitialState();
  assert.equal(state.crawler.name, undefined);
  assert.equal(state.crawler.level, null);
  assert.equal(state.crawler.race, undefined);
  assert.equal(state.crawler.class, undefined);
  assert.equal(state.crawler.xp, undefined);
  assert.equal(state.crawler.maxXp, undefined);
  assert.equal(state.crawler.availableAttributePoints, undefined);
  assert.deepEqual(state.crawler.attributes, {});
  assert.equal(state.broadcast.viewers, undefined);
  assert.equal(state.inventory.length, 0);
  assert.equal(state.achievements.length, 0);
  assert.equal(state.skills.length, 0);
  assert.equal(state.effects.length, 0);
});

test("legacy achievement reward text remains visible as a structured reward", () => {
  const state = projectState(floor6Timeline, 25);
  const achievement = state.achievements.find((entry) => entry.achievementId === "ach-barely");
  assert.deepEqual(achievement.rewards, [{
    kind: "other",
    description: "+250 XP · +50 FAME · TITLE: UNBREAKABLE",
  }]);
});

test("initial-state achievements retain valid recipients", () => {
  const state = createInitialState({
    achievements: [
      { id: "achievement-donut", title: "Cat Lady", recipient: "donut" },
      { id: "achievement-invalid", title: "Unknown", recipient: "not-a-crawler" },
    ],
  });

  assert.equal(state.achievements[0].recipient, "donut");
  assert.equal(state.achievements[1].recipient, undefined);
});

test("projection at sequence 1 creates initial quest record with explicit fixture adapter", () => {
  const customInitial = createInitialState();
  customInitial.quests = legacyFloor6Quests;
  const state = projectState(floor6Events, 1, [], customInitial);
  assert.equal(state.sequence, 1);
  assert.equal(state.quests.length, 1);
  assert.equal(state.quests[0].title, "Tutorial: Reach the Stairs");
});

test("projection at sequence 4 equips Rogue's Hood", () => {
  const state = projectState(floor6Events, 4, floor6Snapshots);
  assert.equal(state.equippedSlots["HEAD"], "inst-hood-1");
  const hood = state.inventory.find((i) => i.instanceId === "inst-hood-1");
  assert.ok(hood);
  assert.equal(hood.isEquipped, true);
});

test("stat breakdown calculates total value with gear and effects", () => {
  const state = projectState(floor6Events, 30, floor6Snapshots, createInitialState(floor6Timeline.initialState));
  const dexBreakdown = getStatBreakdown(state, "Dexterity");
  assert.equal(dexBreakdown.baseValue, 34);
  assert.equal(dexBreakdown.gearContributions.length, 2);
  assert.equal(dexBreakdown.totalValue, 44);
});

test("snapshot acceleration produces identical results to full replay", () => {
  const fullReplayState = projectState(floor6Events, 35, [], createInitialState(floor6Timeline.initialState));
  const snapshotAcceleratedState = projectState(floor6Events, 35, floor6Snapshots, createInitialState(floor6Timeline.initialState));
  assert.equal(fullReplayState.sequence, snapshotAcceleratedState.sequence);
  assert.equal(fullReplayState.crawler.xp, snapshotAcceleratedState.crawler.xp);
  assert.equal(fullReplayState.inventory.length, snapshotAcceleratedState.inventory.length);
  assert.equal(fullReplayState.effects.length, snapshotAcceleratedState.effects.length);
});

test("item consumption reduces stack quantity", () => {
  const state = projectState(floor6Events, 28, floor6Snapshots);
  const vial = state.inventory.find((i) => i.instanceId === "inst-heal-vial");
  assert.ok(vial);
  assert.equal(vial.quantity, 6);
});

test("checked-in Floor 6 timeline validates successfully", () => {
  const validation = validateCrawlerTimeline(floor6Timeline);
  assert.equal(validation.valid, true, `Validation errors: ${validation.errors.join("; ")}`);
  assert.equal(validation.errors.length, 0);
});

test("valid timeline can be exported and re-imported with equivalent projected state", () => {
  const exportedJson = JSON.stringify(floor6Timeline);
  const importedDoc = JSON.parse(exportedJson);
  const validation = validateCrawlerTimeline(importedDoc);
  assert.equal(validation.valid, true);

  const origState = projectState(floor6Timeline, 51);
  const reimportedState = projectState(importedDoc, 51);
  assert.equal(reimportedState.sequence, origState.sequence);
  assert.equal(reimportedState.crawler.level, origState.crawler.level);
  assert.equal(reimportedState.inventory.length, origState.inventory.length);
});

test("invalid schema rejects non-compliant documents", () => {
  const invalidDoc = {
    schemaVersion: "invalid/version",
    timeline: { id: "bad", title: "" },
  };
  const validation = validateCrawlerTimeline(invalidDoc);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.length > 0);
});

test("notification delivery metadata is accepted only on timeline events", () => {
  const delivery = { delivered: true, kind: "system", severity: "info" };

  const eventDoc = JSON.parse(JSON.stringify(compiledTimeline));
  eventDoc.events[0].notificationDelivery = delivery;
  assert.equal(validateCrawlerTimeline(eventDoc).valid, true);

  const countdownDoc = JSON.parse(JSON.stringify(compiledTimeline));
  countdownDoc.countdowns[0].references[0].notificationDelivery = delivery;
  const countdownValidation = validateCrawlerTimeline(countdownDoc);
  assert.equal(countdownValidation.valid, false);

  const observationDoc = JSON.parse(JSON.stringify(compiledTimeline));
  observationDoc.observations[0].notificationDelivery = delivery;
  const observationValidation = validateCrawlerTimeline(observationDoc);
  assert.equal(observationValidation.valid, false);
});

test("rejects document with duplicate or out-of-order event sequence numbers", () => {
  const badDoc = JSON.parse(JSON.stringify(floor6Timeline));
  badDoc.events[1].sequence = 1;
  const validation = validateCrawlerTimeline(badDoc);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some((e) => e.includes("not strictly increasing")));
});

test("rejects document with duplicate event or source IDs", () => {
  const badDoc = JSON.parse(JSON.stringify(floor6Timeline));
  badDoc.events[1].id = badDoc.events[0].id;
  const validation = validateCrawlerTimeline(badDoc);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some((e) => e.includes("Duplicate event ID")));
});

test("rejects document with evidence sourceId missing from sources catalog", () => {
  const badDoc = JSON.parse(JSON.stringify(floor6Timeline));
  badDoc.events[0].evidence = [{ sourceId: "non-existent-source" }];
  const validation = validateCrawlerTimeline(badDoc);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some((e) => e.includes("does not exist in sources catalog")));
});

test("rejects document with item references to unacquired items", () => {
  const badDoc = JSON.parse(JSON.stringify(floor6Timeline));
  badDoc.events.push({
    id: "evt-seq-999",
    sequence: 999,
    type: "ItemEquipped",
    position: { floor: 6 },
    summary: "Equipped ghost item",
    evidence: [{ sourceId: "src-wda-system-log" }],
    itemInstanceId: "non-existent-instance-id",
    slot: "TORSO",
  });
  const validation = validateCrawlerTimeline(badDoc);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some((e) => e.includes("was not acquired prior to or at this sequence")));
});

test("minimal non-Floor-6 document does not inherit Floor 6 state, inventory, quests, or snapshots", () => {
  const minimalDoc = {
    schemaVersion: "crawler-timeline/v1",
    timeline: {
      id: "tl-minimal",
      title: "Minimal Test Timeline",
      story: { id: "st-minimal", title: "Minimal Story" },
    },
    sources: [
      {
        id: "src-min",
        kind: "official-text",
        trust: "primary",
        title: "Minimal Source",
        url: "https://g1ddy.github.io/crawler-command-interface/schema/crawler-timeline.v1.schema.json",
      },
    ],
    initialState: {
      crawler: {
        name: "ALICE",
        level: 1,
        race: "HUMAN",
        class: "WARRIOR",
        xp: 0,
        maxXp: 100,
        attributes: { Strength: 10, Dexterity: 10, Constitution: 10, Intelligence: 10, Charisma: 10 },
        condition: { currentHealth: 100, maxHealth: 100, currentMana: 50, maxMana: 50, currentStamina: 50, maxStamina: 50 },
      },
      inventory: [],
      achievements: [],
      skills: [],
      quests: [],
      entitlements: [],
    },
    events: [
      {
        id: 'evt-min-1',
        sequence: 1,
        type: 'NarrativeEvent',
        kind: 'floor-entered',
        position: { floor: 1 },
        summary: 'Entered Floor 1',
        evidence: [{ sourceId: 'src-min' }],
      },
    ],
  };

  const validation = validateCrawlerTimeline(minimalDoc);
  assert.equal(validation.valid, true, `Validation failed: ${validation.errors.join('; ')}`);

  const projected = projectState(minimalDoc, 1);
  assert.equal(projected.crawler.name, 'ALICE');
  assert.equal(projected.crawler.level, 1);
  assert.equal(projected.inventory.length, 0);
  assert.equal(projected.quests.length, 0);
  assert.equal(projected.achievements.length, 0);
  assert.equal(projected.broadcast.viewers, undefined);
});

// MULTI-FLOOR & AUTHORING TESTS

test("floor-1.json validates successfully against crawler-floor/v2 schema", () => {
  const validation = validateCrawlerFloor(floor1AuthoredDoc);
  assert.equal(validation.valid, true, `Floor 1 validation errors: ${validation.errors.join('; ')}`);
});

test("floor-2.json validates successfully against crawler-floor/v2 schema", () => {
  const validation = validateCrawlerFloor(floor2AuthoredDoc);
  assert.equal(validation.valid, true, `Floor 2 validation errors: ${validation.errors.join('; ')}`);
});

test("compiler produces a valid runtime timeline document from authored floor files", () => {
  const doc = compileFloorFiles([floor1AuthoredDoc, floor2AuthoredDoc]);
  const validation = validateCrawlerTimeline(doc);
  assert.equal(validation.valid, true, `Compiled timeline validation errors: ${validation.errors.join('; ')}`);
  assert.equal(doc.schemaVersion, "crawler-timeline/v2");
  assert.ok(Array.isArray(doc.floors));
  assert.equal(doc.floors.length, 2);
  assert.equal(doc.floors[0].ordinal, 1);
  assert.equal(doc.floors[1].ordinal, 2);
  assert.equal(doc.floors[0].endSequence + 1, doc.floors[1].startSequence);
  const floor1Countdown = doc.countdowns?.find((countdown) => countdown.id === "countdown-floor-1-collapse");
  assert.ok(floor1Countdown);
  assert.ok(floor1Countdown.references.length >= 18);
  assert.deepEqual(
    [floor1Countdown.references[0].remainingSeconds, floor1Countdown.references.at(-1).remainingSeconds],
    [432000, 0]
  );
  const floor2Countdown = doc.countdowns?.find((countdown) => countdown.id === "countdown-floor-2-collapse");
  assert.ok(floor2Countdown.references.length >= 14);
  assert.deepEqual(
    floor2Countdown.references.slice(0, 3).map((reference) => [reference.sequence, reference.remainingSeconds]),
    [
      [doc.events.find((event) => event.id === "evt-f2-early-access").sequence, 540000],
      [doc.events.find((event) => event.id === "evt-f2-entered").sequence, 525600],
      [doc.events.find((event) => event.id === "evt-f2-countdown-start").sequence, 518400],
    ]
  );
  const floor2End = projectState(doc, doc.events.at(-1).sequence);
  assert.equal(floor2End.crawler.level, 13);
  assert.equal(floor2End.broadcast.viewers, 212000000000);
  assert.equal(doc.sources.find((s) => s.id === "src-book-1")?.citationStyle, "Chapter {chapter}");
  assert.equal(doc.events.find((event) => event.id === "evt-f1-entered")?.position.chapter, 1);
});

test("compiler rejects floor files with conflicting item definitions", () => {
  const docA = JSON.parse(JSON.stringify(floor1AuthoredDoc));
  const docB = JSON.parse(JSON.stringify(floor1AuthoredDoc));
  docB.floor.id = "floor-2";
  docB.floor.ordinal = 2;
  const remapFloorScopedIds = (value) => {
    if (typeof value === "string") {
      return value.replace(/^evt-f1-/, "evt-f2-").replace(/^countdown-floor-1-/, "countdown-floor-2-");
    }
    if (Array.isArray(value)) return value.map(remapFloorScopedIds);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, remapFloorScopedIds(child)]));
    }
    return value;
  };
  Object.assign(docB, remapFloorScopedIds(docB));
  docB.events.forEach((e) => {
    e.position.floor = 2;
  });
  docB.catalog.items[0].slot = "HEAD";
  assert.throws(() => compileFloorFiles([docA, docB]), /Conflicting catalog item definition/);
});

test("floor authoring supports replayable EffectApplied events", () => {
  const doc = JSON.parse(JSON.stringify(floor1AuthoredDoc));
  const order = doc.events.length + 1;
  doc.events.push({ id: "evt-f1-effect", order, type: "EffectApplied", effectId: "effect-f1-test", name: "Test Effect", effectType: "good", durationSeconds: 60, description: "A schema and compiler regression test.", statModifiers: { Strength: 1 }, position: { floor: 1, book: 1, chapter: 30 }, summary: "Carl receives a test effect.", evidence: [{ sourceId: "src-book-1", confidence: "confirmed" }] });
  assert.equal(validateCrawlerFloor(doc).valid, true);
  const compiled = compileFloorFiles([doc]);
  const state = projectState(compiled, order);
  assert.equal(state.effects[0]?.effectId, "effect-f1-test");
  assert.equal(state.effects[0]?.statModifiers?.Strength, 1);
});

test("compiler rejects floor files with mismatched storyId", () => {
  const docA = JSON.parse(JSON.stringify(floor1AuthoredDoc));
  const docB = JSON.parse(JSON.stringify(floor1AuthoredDoc));
  docB.floor.id = "floor-2";
  docB.floor.ordinal = 2;
  docB.storyId = "other-story";
  assert.throws(() => compileFloorFiles([docA, docB]), /Mismatched storyId across floor files/);
});

test("floor validator rejects achievement rewards with uncatalogued item references", () => {
  const badDoc = JSON.parse(JSON.stringify(floor1AuthoredDoc));
  badDoc.catalog.achievements[0].reward.push({ kind: "item", itemId: "uncatalogued-reward-item" });
  const validation = validateCrawlerFloor(badDoc);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some((e) => e.includes("reward references itemId \"uncatalogued-reward-item\" not found")));
});

test("ItemCrafted events project crafted items into inventory", () => {
  const doc = JSON.parse(JSON.stringify(floor1AuthoredDoc));
  doc.events.push({ id: "evt-f1-craft-bomb", order: doc.events.length + 1, type: "ItemCrafted", position: { floor: 1, book: 1, chapter: 30 }, summary: "Carl crafts a goblin explosive", item: { instanceId: "inst-f1-crafted-bomb", itemId: "item-goblin-copper-chopper", quantity: { known: true, value: 1 } }, evidence: [{ sourceId: "src-book-1", confidence: "confirmed" }] });
  const compiled = compileFloorFiles([doc]);
  assert.equal(compiled.events.at(-1).type, "ItemCrafted");
  const state = projectState(compiled, compiled.events.length);
  const craftedItem = state.inventory.find((i) => i.instanceId === "inst-f1-crafted-bomb");
  assert.ok(craftedItem);
  assert.equal(state.recentLogs[0].category, "loot");
});

test("cross-floor item provenance is preserved when replaying later events", () => {
  const shirtAcquiredAt = compiledTimeline.events.find((event) => event.id === "evt-f1-trollskin-shirt")?.sequence;
  assert.ok(shirtAcquiredAt);
  const stateAtEnd = projectState(compiledTimeline, shirtAcquiredAt);
  const shirt = stateAtEnd.inventory.find((i) => i.itemId === "item-trollskin-shirt-of-pummeling");
  assert.ok(shirt);
  assert.equal(shirt.source, "First Floor");
});

test("the checked-in runtime fixture includes Floors 2-7 and preserves Floor 1 inventory", () => {
  assert.equal(compiledTimeline.floors?.length, 7);
  const floor2 = compiledTimeline.floors?.find((floor) => floor.ordinal === 2);
  assert.ok(floor2);
  const endOfFloor2 = projectState(compiledTimeline, floor2.endSequence);
  assert.ok(endOfFloor2.inventory.some((item) => item.itemId === "item-trollskin-shirt-of-pummeling"));
  assert.ok(endOfFloor2.inventory.some((item) => item.itemId === "item-enchanted-bigboi-boxers"));

  const floor3 = compiledTimeline.floors?.find((floor) => floor.ordinal === 3);
  assert.ok(floor3);
  const endOfFloor3 = projectState(compiledTimeline, floor3.endSequence);
  assert.ok(endOfFloor3.inventory.some((item) => item.itemId === "item-carls-doomsday-scenario"));
});

test("projection preserves unknown quantity state for Floor 2 proximity trigger", () => {
  const floor2 = compiledTimeline.floors?.find((floor) => floor.ordinal === 2);
  assert.ok(floor2);
  const stateAtFloor2End = projectState(compiledTimeline, floor2.endSequence);
  const triggerItem = stateAtFloor2End.inventory.find((item) => item.instanceId === "inst-f2-proximity-trigger");
  assert.ok(triggerItem);
  assert.equal(triggerItem.quantity, 0);
  assert.ok(triggerItem.quantityObject);
  assert.equal(triggerItem.quantityObject.known, false);
});

test("compiler rejects floor files with missing item or achievement catalog references", () => {
  const badFloorDoc = JSON.parse(JSON.stringify(floor1AuthoredDoc));
  badFloorDoc.events.push({ id: "evt-f1-bad-ref", order: 20, type: "ItemAcquired", position: { floor: 1 }, summary: "Acquired uncatalogued item", item: { instanceId: "inst-bad", itemId: "non-existent-catalog-item-id", quantity: { known: true, value: 1 } }, evidence: [{ sourceId: "src-book-1", confidence: "confirmed" }] });
  assert.throws(() => compileFloorFiles([badFloorDoc]), /not found in floor catalog|unmapped item/);
});

test("compiled timeline can be exported and re-imported with equivalent projected state", () => {
  const exported = JSON.stringify(compiledTimeline);
  const reimported = JSON.parse(exported);
  const validation = validateCrawlerTimeline(reimported);
  assert.equal(validation.valid, true);
  const endSeq = compiledTimeline.events[compiledTimeline.events.length - 1].sequence;
  const origState = projectState(compiledTimeline, endSeq);
  const reimportedState = projectState(reimported, endSeq);
  assert.equal(reimportedState.sequence, origState.sequence);
  assert.equal(reimportedState.inventory.length, origState.inventory.length);
  assert.equal(reimportedState.achievements.length, origState.achievements.length);
});

test("ItemEquipped and ItemUnequipped correctly manage equipped slot state and isEquipped flags", () => {
  let state = createInitialState();
  state = projectState([{ id: "evt-ring1", sequence: 1, type: "ItemAcquired", summary: "Acquired Ring 1", item: { instanceId: "inst-ring-1", itemId: "item-ring-1", name: "Ring of Might", category: "equipment", slot: "RING", quantity: 1, stats: { Strength: 5 } } }, { id: "evt-ring2", sequence: 2, type: "ItemAcquired", summary: "Acquired Ring 2", item: { instanceId: "inst-ring-2", itemId: "item-ring-2", name: "Ring of Wisdom", category: "equipment", slot: "RING", quantity: 1, stats: { Intelligence: 10 } } }], 2, [], state);
  assert.equal(state.inventory.length, 2);
  state = projectState([{ id: "evt-equip1", sequence: 3, type: "ItemEquipped", itemInstanceId: "inst-ring-1", slot: "RING", summary: "Equipped Ring of Might" }], 3, [], state);
  assert.equal(state.equippedSlots["RING"], "inst-ring-1");
  assert.equal(state.inventory.find((i) => i.instanceId === "inst-ring-1")?.isEquipped, true);
  state = projectState([{ id: "evt-equip2", sequence: 4, type: "ItemEquipped", itemInstanceId: "inst-ring-2", slot: "RING", summary: "Equipped Ring of Wisdom" }], 4, [], state);
  assert.equal(state.equippedSlots["RING"], "inst-ring-2");
  assert.equal(state.inventory.find((i) => i.instanceId === "inst-ring-1")?.isEquipped, false);
  assert.equal(state.inventory.find((i) => i.instanceId === "inst-ring-2")?.isEquipped, true);
  state = projectState([{ id: "evt-unequip", sequence: 5, type: "ItemUnequipped", itemInstanceId: "inst-ring-2", slot: "RING", summary: "Unequipped Ring of Wisdom" }], 5, [], state);
  assert.equal(state.equippedSlots["RING"], null);
  assert.equal(state.inventory.find((i) => i.instanceId === "inst-ring-2")?.isEquipped, false);
});

test("ItemLocked, ItemUnlocked, ItemLockToggled, and ItemRepaired modify item state", () => {
  let state = createInitialState();
  state = projectState([{ id: "evt-shield", sequence: 1, type: "ItemAcquired", summary: "Acquired Shield", item: { instanceId: "inst-shield-1", itemId: "item-shield", name: "Kite Shield", category: "equipment", slot: "SPECIAL", quantity: 1, durability: { current: 50, max: 100 } } }], 1, [], state);
  let shield = state.inventory.find((i) => i.instanceId === "inst-shield-1");
  assert.ok(shield);
  assert.equal(shield.isLocked, false);
  assert.equal(shield.durability?.current, 50);
  state = projectState([{ id: "evt-lock", sequence: 2, type: "ItemLocked", itemInstanceId: "inst-shield-1", summary: "Locked Shield" }], 2, [], state);
  shield = state.inventory.find((i) => i.instanceId === "inst-shield-1");
  assert.equal(shield?.isLocked, true);
  state = projectState([{ id: "evt-toggle", sequence: 3, type: "ItemLockToggled", itemInstanceId: "inst-shield-1", summary: "Unlocked Shield" }], 3, [], state);
  shield = state.inventory.find((i) => i.instanceId === "inst-shield-1");
  assert.equal(shield?.isLocked, false);
  state = projectState([{ id: "evt-repair", sequence: 4, type: "ItemRepaired", itemInstanceId: "inst-shield-1", amount: 30, summary: "Repaired Shield" }], 4, [], state);
  shield = state.inventory.find((i) => i.instanceId === "inst-shield-1");
  assert.equal(shield?.durability?.current, 80);
});

test("compareGearStats and checkItemRequirements evaluate gear deltas and requirements", () => {
  const crawler = { name: "CARL G.", level: 42, race: "PRIMAL", class: "SCOUT", attributes: { Strength: 24, Dexterity: 34, Constitution: 30, Intelligence: 18, Charisma: 20 } };
  const deltas = compareGearStats({ stats: { Dexterity: 4, Armor: 15 } }, { stats: { Dexterity: 10, Armor: 10, Strength: 5 } });
  assert.equal(deltas.find((d) => d.statName === "Dexterity")?.delta, 6);
  assert.equal(deltas.find((d) => d.statName === "Armor")?.delta, -5);
  assert.equal(deltas.find((d) => d.statName === "Strength")?.delta, 5);
  assert.equal(checkItemRequirements(crawler, { level: 40, Strength: 20, class: "SCOUT" }).met, true);
  assert.equal(checkItemRequirements(crawler, { level: 50, Strength: 30 }).met, false);
  assert.equal(checkItemRequirements(crawler, { strength: 24 }).met, true);
  const unknownRequirement = checkItemRequirements(crawler, { strength: 999, agility: 1 });
  assert.equal(unknownRequirement.met, false);
  assert.equal(unknownRequirement.details.find((d) => d.key === "strength")?.current, 24);
  assert.equal(unknownRequirement.details.find((d) => d.key === "agility")?.current, "N/A");
  assert.equal(unknownRequirement.details.find((d) => d.key === "agility")?.met, false);
});

test("floor endpoint follows appended events instead of a stale compiled segment", () => {
  const events = [{ sequence: 1, position: { floor: 1 } }, { sequence: 19, position: { floor: 1 } }, { sequence: 20, position: { floor: 1 } }];
  assert.equal(getFloorEndSequence(events, 1, 19), 20);
  assert.equal(getFloorEndSequence(events, 2, 19), 19);
});

test("AttributeModified event allocates attribute points correctly", () => {
  let state = createInitialState({ crawler: { attributes: { Strength: 24 }, availableAttributePoints: 5 } });
  assert.equal(state.crawler.availableAttributePoints, 5);
  assert.equal(state.crawler.attributes.Strength, 24);
  state = projectState([{ id: "evt-attr-1", sequence: 1, type: "AttributeModified", attribute: "Strength", source: "allocation", delta: 1, summary: "Allocated +1 point to Strength" }], 1, [], state);
  assert.equal(state.crawler.attributes.Strength, 25);
  assert.equal(state.crawler.availableAttributePoints, 4);
});

test("Hotlist remains absent until an explicit replay-bounded assignment", () => {
  const initialState = createInitialState({ skills: [{ skillId: "skill-discovered", name: "Discovered Skill" }] });
  assert.deepEqual(initialState.hotlist, []);
  assert.deepEqual(createInitialState({ hotlist: ["skill-authored"] }).hotlist, ["skill-authored"]);
  assert.deepEqual(projectState(compiledTimeline, compiledTimeline.events.at(-1).sequence).hotlist, []);

  const events = [
    { id: "evt-skill-1", sequence: 1, type: "SkillGranted", skillId: "skill-granted", name: "Granted Skill", summary: "Granted a skill" },
    { id: "evt-hotlist-1", sequence: 2, type: "HotlistUpdated", index: 2, skillId: "skill-granted", summary: "Assigned Granted Skill to hotlist slot 3" },
  ];

  assert.deepEqual(projectState(events, 1, [], initialState).hotlist, []);
  assert.equal(projectState(events, 2, [], initialState).hotlist[2], "skill-granted");
});

test("item requirement evaluation against live state vs historical state during timeline replay", () => {
  const initialState = createInitialState({ crawler: { attributes: { Strength: 24 }, availableAttributePoints: 5 } });
  const events = [{ id: "evt-acq-sword", sequence: 1, type: "ItemAcquired", summary: "Acquired Heavy Greatsword", item: { instanceId: "inst-greatsword", itemId: "item-greatsword", name: "Heavy Greatsword", category: "equipment", slot: "SPECIAL", quantity: 1, requirements: { Strength: 25 } } }, { id: "evt-attr-up", sequence: 2, type: "AttributeModified", attribute: "Strength", source: "allocation", delta: 1, summary: "Allocated +1 point to Strength" }];
  const historicalState = projectState(events, 1, [], initialState);
  assert.equal(historicalState.crawler.attributes.Strength, 24);
  const liveState = projectState(events, 2, [], initialState);
  assert.equal(liveState.crawler.attributes.Strength, 25);
  const item = historicalState.inventory.find((i) => i.instanceId === "inst-greatsword");
  assert.ok(item);
  assert.equal(checkItemRequirements(historicalState.crawler, item.requirements).met, false);
  assert.equal(checkItemRequirements(liveState.crawler, item.requirements).met, true);
});

test("QuestUpdated event updates quest status and filtering excludes non-active quests from active tab", () => {
  let state = createInitialState();
  state = projectState([{ id: "evt-quest-complete", sequence: 1, type: "QuestUpdated", questId: "q-stairwell", title: "Tutorial: Reach the Stairs", urgency: "COMPLETED", goals: ["Find the emergency stairwell"], rewards: "150 XP", status: "completed", summary: "Completed Tutorial: Reach the Stairs" }, { id: "evt-quest-fail", sequence: 2, type: "QuestUpdated", questId: "q-defend", title: "Defend Outpost", urgency: "STANDARD", goals: ["Hold the line"], rewards: "None", status: "failed", summary: "Failed Defend Outpost" }, { id: "evt-quest-active", sequence: 3, type: "QuestUpdated", questId: "q-boss", title: "Defeat Boss", urgency: "URGENT", goals: ["Defeat Dungeon Boss"], rewards: "Legendary Chest", status: "active", summary: "Started Defeat Boss quest" }], 3, [], state);
  assert.equal(state.quests.length, 3);
  assert.equal(state.quests.filter((q) => q.status === "active").length, 1);
  assert.equal(state.quests.filter((q) => q.status === "completed").length, 1);
  assert.equal(state.quests.filter((q) => q.status === "failed").length, 1);
});

test("createInitialState preserves quests without forcing a status when absent", () => {
  const state = createInitialState({ crawler: { name: "CARL G.", level: 42, attributes: { Strength: 24, Dexterity: 34, Constitution: 30, Intelligence: 18, Charisma: 20 }, condition: { currentHealth: 3100, maxHealth: 4200, currentMana: 800, maxMana: 1360, currentStamina: 200, maxStamina: 280 } }, quests: [{ questId: "q-nostatus", title: "Quest Without Status", urgency: "STANDARD", goals: ["Do something"], rewards: "100 XP" }] });
  assert.equal(state.quests.length, 1);
  assert.equal(state.quests[0].status, undefined);
});

test("filtering does not silently classify quests without a status as active", () => {
  const quests = [{ questId: "q-1", title: "Active Quest", status: "active" }, { questId: "q-2", title: "Statusless Quest" }, { questId: "q-3", title: "Completed Quest", status: "completed" }];
  const activeQuests = quests.filter((q) => q.status === "active");
  const completedQuests = quests.filter((q) => q.status === "completed");
  const failedQuests = quests.filter((q) => q.status === "failed");
  const unknownQuests = quests.filter((q) => q.status === undefined);
  assert.equal(activeQuests.length, 1);
  assert.deepEqual(activeQuests.map((q) => q.questId), ["q-1"]);
  assert.equal(completedQuests.length, 1);
  assert.equal(failedQuests.length, 0);
  assert.deepEqual(unknownQuests.map((q) => q.questId), ["q-2"]);
});

test("AchievementUnlocked does not manufacture an icon when none is sourced", () => {
  const state = createInitialState({
    crawler: { name: "Test", level: 1, attributes: {}, condition: {} },
    achievements: [],
  });
  const projected = applyEvent(state, {
    id: "evt-achievement-no-icon",
    sequence: 1,
    type: "AchievementUnlocked",
    achievement: { id: "achievement-no-icon", title: "No Icon Authored" },
  });
  assert.equal(projected.achievements[0].icon, "");
});

test("Awards / Boxes require an explicit, source-backed inventory transition", () => {
  const achievement = compiledTimeline.events.find((event) => event.id === "evt-f1-achievement-early-adopter");
  const award = compiledTimeline.events.find((event) => event.id === "evt-f1-award-early-adopter-box");
  const opened = compiledTimeline.events.find((event) => event.id === "evt-f1-open-early-adopter-box");

  assert.ok(achievement && award && opened);
  assert.equal(award.type, "ItemAcquired");
  assert.equal(award.causationId, achievement.id);
  assert.equal(achievement.notificationDelivery?.kind, "achievement");
  assert.equal(award.notificationDelivery, undefined);
  assert.ok(award.evidence.some((e) => e.sourceId === "src-book-1"));

  const beforeAward = projectState(compiledTimeline, achievement.sequence);
  assert.equal(beforeAward.inventory.some((item) => item.instanceId === "inst-f1-award-silver-adventurer-box"), false);

  const afterAward = projectState(compiledTimeline, award.sequence);
  assert.equal(afterAward.inventory.some((item) => item.instanceId === "inst-f1-award-silver-adventurer-box"), true);

  const afterOpening = projectState(compiledTimeline, opened.sequence);
  assert.equal(afterOpening.inventory.some((item) => item.instanceId === "inst-f1-award-silver-adventurer-box"), false);
});


test("timeline validation rejects a snapshot that omits an already formed Party", () => {
  const doc = JSON.parse(fs.readFileSync("data/compiled-timeline.json", "utf8"));
  const partyEvent = doc.events.find((event) => event.type === "PartyFormed");
  assert.ok(partyEvent);
  const projected = projectState(doc, partyEvent.sequence);
  assert.ok(projected.party);

  doc.snapshots = [{
    sequence: partyEvent.sequence,
    state: { ...doc.initialState },
  }];
  delete doc.snapshots[0].state.party;

  const validation = validateCrawlerTimeline(doc);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some((error) => error.includes("omits Party state")));
});

test("projection-neutral countdown events and narrative events execute cleanly through applyEvent without mutating crawler state", () => {
  const initial = createInitialState();
  const countdownTypes = [
    "CountdownReset",
    "CountdownPaused",
    "CountdownResumed",
    "CountdownPhaseChanged",
  ];

  for (const eventType of countdownTypes) {
    const projected = applyEvent(initial, {
      id: `evt-test-${eventType}`,
      sequence: 1,
      type: eventType,
      countdownId: "countdown-test",
      summary: `Test ${eventType}`,
    });
    assert.deepEqual(
      JSON.parse(JSON.stringify(projected.crawler)),
      JSON.parse(JSON.stringify(initial.crawler))
    );
    assert.equal(projected.recentLogs[0].message, `Test ${eventType}`);
  }

  const narrativeProjected = applyEvent(initial, {
    id: "evt-test-narrative",
    sequence: 1,
    type: "NarrativeEvent",
    kind: "floor-entered",
    summary: "Entered floor",
  });
  assert.deepEqual(
    JSON.parse(JSON.stringify(narrativeProjected.crawler)),
    JSON.parse(JSON.stringify(initial.crawler))
  );
  assert.equal(narrativeProjected.recentLogs.length, 0);
});

function extractSchemaEventTypes(schemaPath) {
  const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));
  const types = new Set();
  function search(obj) {
    if (!obj || typeof obj !== "object") return;
    if (obj.properties && obj.properties.type) {
      const t = obj.properties.type;
      if (t.const) types.add(t.const);
      if (t.enum) t.enum.forEach((x) => types.add(x));
    }
    for (const key of Object.keys(obj)) {
      search(obj[key]);
    }
  }
  search(schema.$defs?.event || schema);
  return Array.from(types).sort();
}

test("nullable condition metrics behave correctly across projection scenarios", () => {
  // initial unknown condition values are null
  const initial = createInitialState({ crawler: { name: "Test", level: 1, attributes: {}, condition: {} } });
  assert.equal(initial.crawler.condition.currentHealth, null);
  assert.equal(initial.crawler.condition.maxHealth, null);
  assert.equal(initial.crawler.condition.currentMana, null);

  // a delta against an unknown value leaves it unknown
  const afterDelta1 = applyEvent(initial, {
    id: "evt-delta-unknown",
    sequence: 1,
    type: "ConditionChanged",
    healthDelta: 50,
    manaDelta: -10,
  });
  assert.equal(afterDelta1.crawler.condition.currentHealth, null);
  assert.equal(afterDelta1.crawler.condition.currentMana, null);

  // an explicit condition event establishes a numeric value
  const afterEstablish = applyEvent(afterDelta1, {
    id: "evt-establish",
    sequence: 2,
    type: "ConditionChanged",
    currentHealth: 100,
    maxHealth: 150,
  });
  assert.equal(afterEstablish.crawler.condition.currentHealth, 100);
  assert.equal(afterEstablish.crawler.condition.maxHealth, 150);
  assert.equal(afterEstablish.crawler.condition.currentMana, null);

  // a later delta updates that established value
  const afterDelta2 = applyEvent(afterEstablish, {
    id: "evt-delta-known",
    sequence: 3,
    type: "ConditionChanged",
    healthDelta: -25,
  });
  assert.equal(afterDelta2.crawler.condition.currentHealth, 75);
  assert.equal(afterDelta2.crawler.condition.maxHealth, 150);

  // Item consumed health restoration does not establish unknown values
  const afterConsumedDelta = applyEvent(afterDelta2, {
    id: "evt-consumed-restore",
    sequence: 4,
    type: "ItemConsumed",
    itemInstanceId: "inst-potion",
    quantity: 1,
    healthRestored: 50,
    manaRestored: 50, // mana is still null!
  });
  // Health updates (cap to max)
  assert.equal(afterConsumedDelta.crawler.condition.currentHealth, 125);
  // Mana stays unknown
  assert.equal(afterConsumedDelta.crawler.condition.currentMana, null);

  // replaying before the first establishing observation/event returns null
  const events = [
    { id: "e1", sequence: 1, type: "NarrativeEvent", kind: "other", summary: "Start" },
    { id: "e2", sequence: 2, type: "ConditionChanged", currentHealth: 100, summary: "Set Health" }
  ];
  const replayedSeq1 = projectState(events, 1, [], initial);
  assert.equal(replayedSeq1.crawler.condition.currentHealth, null);
  const replayedSeq2 = projectState(events, 2, [], initial);
  assert.equal(replayedSeq2.crawler.condition.currentHealth, 100);
});

test("schema event discriminators match FLOOR_EVENT_TYPES runtime const array", () => {
  const schemaPaths = [
    "app/domain/schema/crawler-floor.schema.json",
    "app/domain/schema/crawler-floor-raw.schema.json",
    "app/domain/schema/crawler-timeline.schema.json",
  ];

  const floorEventTypesSet = new Set(FLOOR_EVENT_TYPES);

  for (const path of schemaPaths) {
    const schemaTypes = extractSchemaEventTypes(path);
    assert.ok(schemaTypes.length > 0, `Failed to extract event types from ${path}`);
    for (const type of schemaTypes) {
      assert.ok(
        floorEventTypesSet.has(type),
        `Schema ${path} defines event type "${type}" which is missing from FLOOR_EVENT_TYPES`
      );
    }
  }
});

test("every FLOOR_EVENT_TYPES discriminator is accounted for as either state-projecting or projection-neutral", () => {
  const stateProjectingEvents = [
    "ItemAcquired",
    "ItemCrafted",
    "ItemQuantityChanged",
    "ItemEquipped",
    "ItemUnequipped",
    "ItemLocked",
    "ItemUnlocked",
    "ItemLockToggled",
    "ItemRepaired",
    "ItemConsumed",
    "ItemDiscarded",
    "AchievementUnlocked",
    "PermanentEntitlementGranted",
    "AttributeModified",
    "CrawlerRegistered",
    "LevelChanged",
    "RaceClassSelected",
    "XPChanged",
    "HotlistUpdated",
    "EffectApplied",
    "EffectExpired",
    "SkillGranted",
    "SpellGranted",
    "PartyFormed",
    "PartyMemberJoined",
    "PartyMemberLeft",
    "PetAcquired",
    "PetHostilityChanged",
    "PetBonded",
    "PetClassificationChanged",
    "PetItemEquipped",
    "PetUpdated",
    "QuestUpdated",
    "BroadcastUpdated",
    "LeaderboardPublished",
    "SponsorshipUpdated",
    "ConditionChanged",
    "ChatChannelUnlocked",
    "MessageReceived",
  ];

  for (const type of FLOOR_EVENT_TYPES) {
    const isStateProjecting = stateProjectingEvents.includes(type);
    const isNeutral = type in PROJECTION_NEUTRAL_EVENTS;
    assert.ok(
      isStateProjecting || isNeutral,
      `Event type "${type}" in FLOOR_EVENT_TYPES is missing from both state reducers and PROJECTION_NEUTRAL_EVENTS`
    );
    assert.ok(
      !(isStateProjecting && isNeutral),
      `Event type "${type}" cannot be both state-projecting and projection-neutral`
    );
  }
});

test("partial attribute observations preserve only named attributes without inflating snapshot", () => {
  const state = createInitialState({ crawler: { attributes: { Strength: 15 } } });
  assert.equal(state.crawler.attributes.Strength, 15);
  assert.equal(state.crawler.attributes.Dexterity, undefined);
  assert.equal(state.crawler.attributes.Constitution, undefined);
  assert.equal(state.crawler.attributes.Intelligence, undefined);
  assert.equal(state.crawler.attributes.Charisma, undefined);
});

test("observed vs causal authority distinction is preserved and sequence-specific", () => {
  let state = createInitialState({ crawler: { attributes: { Strength: 10 } } });
  state = applyEvent(state, { id: "evt-str-mod", sequence: 5, type: "AttributeModified", attribute: "Strength", delta: 2 }, 5);
  assert.equal(state.crawler.attributes.Strength, 12);
  assert.equal(state.causalProvenance.attributes.Strength, 5);

  const obs = { Strength: { key: "crawler-attributes.Strength", value: 10, status: "stated", basis: "exact-observation", referenceObservationIds: ["obs-str"], sequence: 3, evidence: [] } };

  const presentation = deriveCrawlerPresentation(state, {
    xpProgress: {},
    attributes: obs,
    condition: {},
  });

  const strPresentation = presentation.attributes.find((a) => a.name === "Strength");
  assert.ok(strPresentation);
  assert.equal(strPresentation.value, 12);
  assert.equal(strPresentation.causalValue, 12);
  assert.equal(strPresentation.displayAuthority, "causal");
  assert.equal(strPresentation.observation?.value, 10);

  const evidence = deriveEvidencePresentation(strPresentation.observation, 5, strPresentation.causalValue, strPresentation.displayAuthority);
  assert.equal(evidence.state, "causal-only");
  assert.equal(evidence.badgeLabel, "CAUSAL");
});

test("regression: createInitialState with no timeline state strictly leaves domain unestablished without inventing facts", () => {
  const state = createInitialState();
  const crawler = state.crawler;
  const broadcast = state.broadcast;

  assert.equal(crawler.name, undefined);
  assert.equal(crawler.crawlerNumber, undefined);
  assert.equal(crawler.level, null);
  assert.equal(crawler.race, undefined);
  assert.equal(crawler.class, undefined);
  assert.equal(crawler.xp, undefined);
  assert.equal(crawler.maxXp, undefined);
  assert.equal(crawler.availableAttributePoints, undefined);
  assert.deepEqual(crawler.attributes, {});
  assert.deepEqual(crawler.permanentAttributeModifiers, {});
  assert.equal(broadcast.viewers, undefined);
  assert.equal(broadcast.viewerDelta, undefined);
  assert.equal(broadcast.followers, undefined);
  assert.equal(broadcast.fameRank, undefined);
  assert.equal(broadcast.sponsorInterest, undefined);

  assert.deepEqual(state.inventory, []);
  assert.deepEqual(state.achievements, []);
  assert.deepEqual(state.skills, []);
  assert.deepEqual(state.effects, []);

  const presentation = deriveCrawlerPresentation(state, {
    xpProgress: {},
    attributes: {},
    condition: {},
  });

  assert.equal(presentation.name, "—");
  assert.equal(presentation.portraitInitial, "—");
  assert.equal(presentation.level, undefined);
  assert.equal(presentation.xp, undefined);
  assert.equal(presentation.maxXp, undefined);
  assert.equal(presentation.availablePoints, undefined);
  assert.equal(presentation.canAllocatePoints, false);

  for (const attr of presentation.attributes) {
    assert.equal(attr.value, undefined);
    assert.equal(attr.causalValue, undefined);
    assert.equal(attr.displayAuthority, "causal");
    const evidence = deriveEvidencePresentation(attr.observation, 0, attr.causalValue, attr.displayAuthority);
    assert.equal(evidence.state, "unknown");
    assert.equal(evidence.badgeLabel, "— ABSENT");
  }
});

test("CrawlerRegistered projects crawler identity at Floor 1 entry while keeping prior sequences unestablished", () => {
  const registrationEvent = compiledTimeline.events.find((event) => event.id === "evt-f1-entered");
  assert.ok(registrationEvent, "evt-f1-entered should exist in compiled timeline");
  assert.equal(registrationEvent.type, "CrawlerRegistered");

  const beforeEntry = projectState(compiledTimeline, registrationEvent.sequence - 1);
  assert.equal(beforeEntry.crawler.name, undefined);
  assert.equal(beforeEntry.crawler.crawlerNumber, undefined);
  assert.equal(beforeEntry.crawler.race, undefined);

  const atEntry = projectState(compiledTimeline, registrationEvent.sequence);
  assert.equal(atEntry.crawler.name, "Carl");
  assert.equal(atEntry.crawler.crawlerNumber, "4,122");
  assert.equal(atEntry.crawler.race, "Human");
});

test("event-derived delta facts preserve unknown baselines without inventing facts", () => {
  let state = createInitialState();

  // AttributeModified with unknown baseline -> Strength remains unknown
  state = applyEvent(state, {
    sequence: 1,
    type: "AttributeModified",
    attribute: "Strength",
    delta: 10,
    source: "narrative",
  });
  assert.equal(state.crawler.attributes.Strength, undefined);
  assert.equal(state.causalProvenance.attributes.Strength, undefined);

  // XPChanged with xpDelta and unknown baseline -> XP remains unknown
  state = applyEvent(state, {
    sequence: 2,
    type: "XPChanged",
    xpDelta: 100,
  });
  assert.equal(state.crawler.xp, undefined);
  assert.equal(state.causalProvenance.xp, undefined);

  // LevelChanged with absolute value -> establishes level
  state = applyEvent(state, {
    sequence: 3,
    type: "LevelChanged",
    level: 2,
  });
  assert.equal(state.crawler.level, 2);
  assert.equal(state.causalProvenance.level, 3);
});

test("allocation event updates available points without fabricating attribute value from unknown baseline", () => {
  let state = createInitialState({
    crawler: { attributes: {}, availableAttributePoints: 5 },
  });

  state = applyEvent(state, {
    sequence: 10,
    type: "AttributeModified",
    attribute: "Strength",
    delta: 1,
    source: "allocation",
  });

  assert.equal(state.crawler.attributes.Strength, undefined);
  assert.equal(state.crawler.availableAttributePoints, 4);
  assert.equal(state.causalProvenance.attributes.Strength, undefined);
  assert.equal(state.causalProvenance.availableAttributePoints, 10);
});

test("allocation event updates both attribute and available points from known baselines", () => {
  let state = createInitialState({
    crawler: { attributes: { Strength: 15 }, availableAttributePoints: 5 },
  });

  state = applyEvent(state, {
    sequence: 10,
    type: "AttributeModified",
    attribute: "Strength",
    delta: 1,
    source: "allocation",
  });

  assert.equal(state.crawler.attributes.Strength, 16);
  assert.equal(state.crawler.availableAttributePoints, 4);
  assert.equal(state.causalProvenance.attributes.Strength, 10);
  assert.equal(state.causalProvenance.availableAttributePoints, 10);
});

test("event-derived delta facts apply normally to known baselines", () => {
  let state = createInitialState({
    crawler: {
      attributes: { Strength: 15 },
      xp: 50,
      level: null,
    }
  });

  // AttributeModified with known baseline -> Strength changes normally
  state = applyEvent(state, {
    sequence: 1,
    type: "AttributeModified",
    attribute: "Strength",
    delta: 10,
    source: "narrative",
  });
  assert.equal(state.crawler.attributes.Strength, 25);
  assert.equal(state.causalProvenance.attributes.Strength, 1);

  // XPChanged with known baseline -> XP changes normally
  state = applyEvent(state, {
    sequence: 2,
    type: "XPChanged",
    xpDelta: 100,
  });
  assert.equal(state.crawler.xp, 150);
  assert.equal(state.causalProvenance.xp, 2);
});
