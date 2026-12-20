import assert from "node:assert/strict";
import test from "node:test";
import {
  deriveItemInspectorPresentation,
  deriveItemProvenancePresentation,
  deriveStatDeltaTone,
  formatEquipmentSlotLabel,
  formatItemQuantityBadge,
  formatUnmetRequirementLines,
  getAwardLedgerDetail,
  getAwardStatusLabel,
} from "../../src/features/inventory/public.ts";

const sampleItem = {
  instanceId: "inst-sword-1",
  itemId: "item-sword",
  name: "Iron Blade",
  category: "EQUIPMENT",
  slot: "TORSO",
  rarity: "rare",
  icon: "⚔",
  description: "A sturdy blade.",
  value: 120,
  quantity: 1,
  maxStack: 1,
  source: "Loot Box",
  acquiredAtSequence: 12,
  isEquipped: true,
  isLocked: true,
  durability: { current: 8, max: 10 },
  stats: { Strength: 4 },
};

test("deriveItemProvenancePresentation matches all 4 event payload shapes and formats occurredAt honestly", () => {
  const events = [
    { sequence: 10, type: "ItemAcquired", summary: "Direct itemInstanceId", itemInstanceId: "inst-sword-1", occurred_at: "Day 1, 02:14" },
    { sequence: 11, type: "ItemEquipped", summary: "Nested item.instanceId", item: { instanceId: "inst-sword-1" }, position: { elapsedSeconds: 95 } },
    { sequence: 12, type: "ItemRepaired", summary: "Nested item.itemInstanceId", item: { itemInstanceId: "inst-sword-1" } },
    { sequence: 13, type: "ItemLocked", summary: "Direct instanceId", instanceId: "inst-sword-1" },
    { sequence: 14, type: "ItemAcquired", summary: "Other item", itemInstanceId: "inst-other" },
  ];

  const presentation = deriveItemProvenancePresentation(sampleItem, events);
  assert.equal(presentation.titleUpper, "IRON BLADE");
  assert.equal(presentation.categorySlotLabel, "EQUIPMENT (TORSO)");
  assert.equal(presentation.durabilityLabel, "8 / 10");
  assert.equal(presentation.statusLabel, "EQUIPPED · 🔒 LOCKED");
  assert.equal(presentation.statsSummary, "+4 Strength");
  assert.equal(presentation.entries.length, 4);
  assert.equal(presentation.entries[0].occurredAt, "Day 1, 02:14");
  assert.equal(presentation.entries[1].occurredAt, "+95s from floor start");
  assert.equal(presentation.entries[2].occurredAt, "exact time not sourced");
  assert.equal(presentation.entries[3].occurredAt, "exact time not sourced");
});

test("inventory, equipment, and award presentation helpers derive honest labels and tones", () => {
  assert.equal(formatItemQuantityBadge({ quantity: 3 }), "3");
  assert.equal(formatItemQuantityBadge({ quantity: 0, quantityObject: { known: false, minimum: 2 } }), "≥2");
  assert.equal(formatItemQuantityBadge({ quantity: 0, quantityObject: { known: false } }), "?");

  const inspector = deriveItemInspectorPresentation(
    { ...sampleItem, isEquipped: false, value: 0, quantityObject: { known: false, minimum: 2 } },
    { itemInstanceId: "inst-sword-1", present: true, quantity: { known: true, value: 2 }, isEquipped: false },
    { met: false, details: [{ key: "Strength", required: 20, current: 14, met: false }] },
  );
  assert.equal(inspector.isEquipment, true);
  assert.equal(inspector.isConsumable, false);
  assert.deepEqual(inspector.observationDetails, ["PRESENT", "QTY 2", "UNEQUIPPED"]);
  assert.equal(inspector.valueLabel, "NOT SOURCED");
  assert.equal(inspector.stackLabel, "≥2 / 1 (Unknown)");
  assert.equal(inspector.unmetRequirementsSummary, "Requirements unmet: Strength 20 (current: 14)");

  assert.equal(deriveStatDeltaTone(3), "positive");
  assert.equal(deriveStatDeltaTone(-2), "danger");
  assert.equal(deriveStatDeltaTone(0), "muted");
  assert.equal(formatEquipmentSlotLabel({ occupant: undefined, observation: undefined, observedOccupant: undefined }), "— Empty Slot");
  assert.equal(formatEquipmentSlotLabel({ occupant: { name: "Cape" }, observation: undefined, observedOccupant: undefined }), "Cape");
  assert.deepEqual(
    formatUnmetRequirementLines({ met: false, details: [{ key: "Dexterity", required: 12, current: 9, met: false }] }),
    ["• Requires Dexterity: 12 (Current: 9)"],
  );

  assert.equal(getAwardStatusLabel({ openedAtSequence: 40, isInInventory: false }), "OPENED");
  assert.equal(getAwardStatusLabel({ openedAtSequence: 0, isInInventory: false }), "OPENED");
  assert.equal(getAwardStatusLabel({ isInInventory: true }), "IN INVENTORY");
  assert.equal(getAwardStatusLabel({ isInInventory: false }), "STATUS NOT SOURCED");
  assert.equal(getAwardLedgerDetail({ openedAtSequence: 40, isInInventory: false }), "Opened at SEQ #40");
  assert.equal(getAwardLedgerDetail({ openedAtSequence: 0, isInInventory: false }), "Opened at SEQ #0");
  assert.equal(getAwardLedgerDetail({ isInInventory: true }), "Present in selected inventory state");
  assert.equal(getAwardLedgerDetail({ isInInventory: false }), "Later status is not sourced");
});

test("deriveItemProvenancePresentation bounds events to selectedSequence and handles edge-case formatting", () => {
  const events = [
    { sequence: 5, type: "ItemAcquired", summary: "Acquired", itemInstanceId: "inst-sword-1", occurred_at: "" },
    { sequence: 12, type: "ItemEquipped", summary: "Equipped", itemInstanceId: "inst-sword-1", occurred_at: "Day 1" },
    { sequence: 25, type: "ItemRepaired", summary: "Future repair", itemInstanceId: "inst-sword-1", occurred_at: "Day 2" },
  ];

  const bounded = deriveItemProvenancePresentation(
    { ...sampleItem, stats: { Strength: 4, Luck: -2 } },
    events,
    { selectedSequence: 12 },
  );
  assert.equal(bounded.entries.length, 2);
  assert.equal(bounded.entries[0].occurredAt, "exact time not sourced");
  assert.equal(bounded.statsSummary, "+4 Strength, -2 Luck");

  const emptyStats = deriveItemProvenancePresentation(
    { ...sampleItem, stats: {} },
    events,
    { selectedSequence: 10 },
  );
  assert.equal(emptyStats.entries.length, 1);
  assert.equal(emptyStats.statsSummary, undefined);
});
