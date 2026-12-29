import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";

import { loadModelingDecisionDocument, loadResearchClaimDocument } from "../../app/domain/research-loader.ts";
import { validateSemanticModelingDecisions, validateTraceCompleteness } from "../../app/domain/research-validator.ts";
import { projectState } from "../../app/domain/projection.ts";
import { projectObservations } from "../../app/domain/observations.ts";
import { validateCrawlerTimeline } from "../../app/domain/validation.ts";
import { deriveAwardHistory } from "../../src/features/inventory/public.ts";

const compiledTimeline = JSON.parse(fs.readFileSync("data/compiled-timeline.json", "utf8"));

test("#350: All 14 Floors 1-7 Equipment & Boxes/Stats research ledgers validate against crawler-research/v1 schema", () => {
  let equipmentTotal = 0;
  let boxesStatsTotal = 0;
  for (const floor of [1, 2, 3, 4, 5, 6, 7]) {
    const eqDoc = loadResearchClaimDocument(`data/raw/research/floor-${floor}/equipment-gear-lifecycle-research.yaml`);
    assert.equal(eqDoc.floor, floor);
    assert.ok(eqDoc.claims.length > 0);
    equipmentTotal += eqDoc.claims.length;

    const bsDoc = loadResearchClaimDocument(`data/raw/research/floor-${floor}/boxes-stats-vitals-research.yaml`);
    assert.equal(bsDoc.floor, floor);
    assert.ok(bsDoc.claims.length > 0);
    boxesStatsTotal += bsDoc.claims.length;
  }
  assert.equal(equipmentTotal, 58, "Expected 58 validated equipment/pet-gear/ticket claims across Floors 1-7");
  assert.equal(boxesStatsTotal, 180, "Expected 180 validated boxes/stats/vitals claims across Floors 1-7");
});

test("#350: All 6 Floors 1-3 modeling-decision files pass semantic validation and trace completeness", () => {
  for (const floor of [1, 2, 3]) {
    for (const topic of ["equipment-gear-lifecycle", "boxes-stats-vitals"]) {
      const research = loadResearchClaimDocument(`data/raw/research/floor-${floor}/${topic}-research.yaml`);
      const decisions = loadModelingDecisionDocument(`data/raw/research/floor-${floor}/${topic}-modeling-decisions.yaml`);
      const sem = validateSemanticModelingDecisions(research, decisions);
      const trace = validateTraceCompleteness(research, decisions);
      assert.equal(sem.valid, true, `Floor ${floor} ${topic} semantic errors: ${sem.errors.join("; ")}`);
      assert.equal(trace.valid, true, `Floor ${floor} ${topic} trace errors: ${trace.errors.join("; ")}`);
    }
  }
});

test("#350: Floor 3 endpoint projects Carl's full Floors 1-3 loadout, Mongo's Floor 3 gear, single Big Top Ticket stack, Floor 3 awards, and Level 27 attributes", () => {
  const floor3 = compiledTimeline.floors.find((f) => f.ordinal === 3);
  assert.ok(floor3, "Floor 3 segment exists in compiled timeline");
  const floor3EndSeq = floor3.endSequence;
  const state = projectState(compiledTimeline, floor3EndSeq);
  const obs = projectObservations(compiledTimeline, floor3EndSeq);

  // Carl's equipped slots across Floors 1-3
  assert.equal(state.equippedSlots.TORSO, "inst-f1-trollskin-shirt");
  assert.equal(state.equippedSlots.NECK, "inst-f1-nightgaunt-cloak");
  assert.equal(state.equippedSlots.FEET, "inst-f1-toe-ring");
  assert.equal(state.equippedSlots.KNEES, "inst-f1-shade-gnoll-kneepads");
  assert.equal(state.equippedSlots.WRISTS, "inst-f1-war-gauntlet");
  assert.equal(state.equippedSlots.LEGS, "inst-f2-bigboi-boxers");
  assert.equal(state.equippedSlots.RING, "inst-f1-silver-ring-plus-2-con");
  assert.equal(state.equippedSlots.SPECIAL, "inst-f3-xistera");

  // Mongo's equipped gear and removal of Fang Caps from Donut's inventory
  const mongo = state.pets?.find((p) => p.petId === "pet-mongo");
  assert.ok(mongo, "Mongo exists at live edge");
  assert.deepEqual(
    (mongo.equippedItems ?? []).map((i) => i.name),
    ["Enchanted Fang Caps", "Location Collar"],
  );
  assert.equal(
    state.inventory.some((i) => i.instanceId === "inst-f3-fang-caps"),
    false,
    "Enchanted Fang Caps leave Donut's inventory once equipped on Mongo",
  );
  assert.equal(
    state.inventory.some((i) => i.instanceId === "inst-f3-acute-ears-potion"),
    false,
    "Consumed Acute Ears skill potion leaves Donut's inventory",
  );

  // Big Top Tickets stacked into a single entry (not duplicated)
  const bigTopItems = state.inventory.filter((i) => i.itemId === "item-big-top-ticket");
  assert.equal(bigTopItems.length, 1, "Carl has a single stacked Big Top Ticket entry");

  // Enchanted Anklet attributed to Donut
  const anklet = state.inventory.find((i) => i.instanceId === "inst-f3-enchanted-anklet-fallen-oak");
  assert.equal(anklet?.owner, "donut");

  // Carl's Floor 3 Platinum Tyrant's Box appears in AWARDS / BOXES
  const awards = deriveAwardHistory(compiledTimeline.events, floor3EndSeq, state.inventory);
  assert.ok(
    awards.some((a) => a.id === "inst-f3-platinum-tyrant-box"),
    "Platinum Tyrant's Box appears in Carl's AWARDS / BOXES history",
  );

  // Carl's Floor 3 Level 27 base attributes & 24 available stat points
  assert.equal(obs.attributes.Strength?.value, 23);
  assert.equal(obs.attributes.Dexterity?.value, 10);
  assert.equal(obs.attributes.Constitution?.value, 12);
  assert.equal(obs.attributes.Intelligence?.value, 5);
  assert.equal(obs.attributes.Charisma?.value, 25);
  assert.equal(obs.attributes.availableAttributePoints?.value, 24);
});

test("#350: validateCrawlerTimeline rejects PetItemEquipped referencing an unacquired itemInstanceId", () => {
  const invalidDoc = structuredClone(compiledTimeline);
  const fangCapsEvent = invalidDoc.events.find((e) => e.id === "evt-f3-fang-caps-equipped");
  assert.ok(fangCapsEvent, "evt-f3-fang-caps-equipped exists in compiled timeline");
  fangCapsEvent.itemInstanceId = "inst-does-not-exist";

  const result = validateCrawlerTimeline(invalidDoc);
  assert.equal(result.valid, false);
  assert.ok(
    result.errors.some((err) => err.includes("inst-does-not-exist") && err.includes("not acquired")),
    `Expected missing itemInstanceId error, got: ${result.errors.join("; ")}`,
  );
});

