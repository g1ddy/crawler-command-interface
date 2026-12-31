import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { projectState } from "../../app/domain/projection.ts";
import { deriveAwardHistory, deriveInventoryPresentation } from "../../src/features/inventory/public.ts";

const compiledTimeline = JSON.parse(fs.readFileSync("data/compiled-timeline.json", "utf8"));

test("Inventory defaults to CARL, separates Donut's Floor 3 items, and hides owner switcher before Floor 3", () => {
  const floor1End = Math.max(
    ...compiledTimeline.events.filter((event) => event.position.floor === 1).map((event) => event.sequence),
  );
  const f1State = projectState(compiledTimeline, floor1End);
  const f1Awards = deriveAwardHistory(compiledTimeline.events, floor1End, f1State.inventory);
  const f1Pres = deriveInventoryPresentation({
    inventory: f1State.inventory,
    equippedSlots: f1State.equippedSlots,
    observations: {},
    crawler: f1State.crawler,
    filter: "ALL ITEMS",
    search: "",
    sortOrder: "newest",
    selectedInstanceId: null,
    awards: f1Awards,
  });

  assert.equal(f1Pres.effectiveOwnerFilter, "carl");
  assert.equal(f1Pres.ownerTabs.some((tab) => tab.visible), false, "owner tabs hidden before Donut owns items");

  const maxSeq = Math.max(...compiledTimeline.events.map((event) => event.sequence));
  const liveState = projectState(compiledTimeline, maxSeq);
  const liveAwards = deriveAwardHistory(compiledTimeline.events, maxSeq, liveState.inventory);

  const carlPres = deriveInventoryPresentation({
    inventory: liveState.inventory,
    equippedSlots: liveState.equippedSlots,
    observations: {},
    crawler: liveState.crawler,
    filter: "ALL ITEMS",
    search: "",
    sortOrder: "newest",
    selectedInstanceId: null,
    awards: liveAwards,
    ownerFilter: "carl",
  });

  assert.equal(carlPres.effectiveOwnerFilter, "carl");
  assert.deepEqual(
    carlPres.ownerTabs.map((t) => [t.id, t.visible]),
    [
      ["carl", true],
      ["donut", true],
      ["all", true],
    ],
  );
  assert.equal(
    carlPres.items.some((item) => item.owner === "donut" || item.owner === "party"),
    false,
    "CARL view excludes Donut's and party-owned items",
  );
  assert.equal(
    carlPres.items.some((item) => item.instanceId === "inst-f3-magical-pet-carrier"),
    false,
    "Party-owned Magical Pet Carrier is not attributed to CARL",
  );
  assert.equal(
    carlPres.items.some((item) => item.instanceId === "inst-f3-celestial-box-carl"),
    false,
    "Borant-vetoed Celestial Quest Box is excluded from Carl's inventory",
  );

  // Carl has 6 Floors 1-3 boxes plus newly compiled Floors 4-7 reward boxes
  assert.ok(carlPres.awards.length >= 8, `Expected at least 8 awards across Floors 1-7, got ${carlPres.awards.length}`);
  const carlF3Box = carlPres.awards.find((a) => a.id === "inst-f3-fan-box-carl");
  assert.ok(carlF3Box, "Carl's Floor 3 Gold Fan Box appears in AWARDS / BOXES");
  assert.ok(carlF3Box.openedAtSequence !== undefined, "Carl's Floor 3 Gold Fan Box is marked OPENED at live edge");
  assert.equal(carlF3Box.isInInventory, false, "Carl's Floor 3 Gold Fan Box is removed from inventory after opening");

  // During the Ch. 13 -> Ch. 17 locked interval, Carl's Fan Box is IN INVENTORY and not yet opened
  const fanBoxAwardSeq = compiledTimeline.events.find((e) => e.id === "evt-f3-fan-box-carl-awarded").sequence;
  const lockedState = projectState(compiledTimeline, fanBoxAwardSeq);
  const lockedAwards = deriveAwardHistory(compiledTimeline.events, fanBoxAwardSeq, lockedState.inventory);
  const lockedCarlBox = lockedAwards.find((a) => a.id === "inst-f3-fan-box-carl");
  assert.ok(lockedCarlBox);
  assert.equal(lockedCarlBox.isInInventory, true);
  assert.equal(lockedCarlBox.openedAtSequence, undefined);

  // DONUT view shows Donut's remaining items (Fang Caps moved to Mongo, Acute Ears Potion consumed) and Donut's Floor 3 Gold Fan Box, with all live actions disabled
  const donutPres = deriveInventoryPresentation({
    inventory: liveState.inventory,
    equippedSlots: liveState.equippedSlots,
    observations: {},
    crawler: liveState.crawler,
    filter: "ALL ITEMS",
    search: "",
    sortOrder: "newest",
    selectedInstanceId: "inst-f3-enchanted-anklet-fallen-oak",
    awards: liveAwards,
    ownerFilter: "donut",
  });

  assert.equal(donutPres.effectiveOwnerFilter, "donut");
  const donutIds = donutPres.items.map((item) => item.instanceId).sort();
  assert.deepEqual(donutIds, [
    "inst-f3-enchanted-anklet-fallen-oak",
    "inst-f3-picture-of-beatrice",
  ]);
  assert.deepEqual(donutPres.selectedItemActions, {
    canConsume: false,
    canEquip: false,
    canUnequip: false,
    canToggleLock: false,
    canDiscard: false,
  });
  assert.equal(donutPres.awards.length, 1);
  assert.equal(donutPres.awards[0].id, "inst-f3-fan-box-donut");
  assert.ok(donutPres.awards[0].openedAtSequence !== undefined);

  // ALL view includes party-owned Magical Pet Carrier with all live actions disabled
  const allPres = deriveInventoryPresentation({
    inventory: liveState.inventory,
    equippedSlots: liveState.equippedSlots,
    observations: {},
    crawler: liveState.crawler,
    filter: "ALL ITEMS",
    search: "",
    sortOrder: "newest",
    selectedInstanceId: "inst-f3-magical-pet-carrier",
    awards: liveAwards,
    ownerFilter: "all",
  });
  assert.ok(
    allPres.items.some((item) => item.instanceId === "inst-f3-magical-pet-carrier"),
    "ALL view includes party-owned Magical Pet Carrier",
  );
  assert.deepEqual(allPres.selectedItemActions, {
    canConsume: false,
    canEquip: false,
    canUnequip: false,
    canToggleLock: false,
    canDiscard: false,
  });
});
