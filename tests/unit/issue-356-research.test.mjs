import assert from "node:assert/strict";
import test from "node:test";

import { loadResearchClaimDocument } from "../../app/domain/research-loader.ts";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { projectState } from "../../app/domain/projection.ts";

const FLOORS = [4, 5, 6, 7];
const VALID_DELIVERIES = new Set([
  "delivered-hud-notice",
  "viewer-broadcast",
  "personal-message-127",
  "non-carl-recipient",
  "timeline-event-only-unestablished",
]);

function seqOf(id) {
  const evt = compiledTimeline.events.find((e) => e.id === id);
  assert.ok(evt, `Event ${id} exists in compiled timeline`);
  return evt.sequence;
}

test("#356: All 4 Floors 4-7 Skills, Magic & Crafting ledgers validate against crawler-research/v1 schema", () => {
  let totalClaims = 0;

  for (const floor of FLOORS) {
    const doc = loadResearchClaimDocument(
      `data/raw/research/floor-${floor}/skills-magic-research.yaml`,
    );
    assert.equal(doc.schemaVersion, "crawler-research/v1");
    assert.equal(doc.storyId, "dcc");
    assert.equal(doc.floor, floor);
    assert.ok(doc.sources.length > 0, `Floor ${floor} must have sources`);
    assert.ok(doc.claims.length > 0, `Floor ${floor} must have claims`);
    totalClaims += doc.claims.length;

    for (const src of doc.sources) {
      assert.match(src.url, /^https?:\/\/\S+$/, `Floor ${floor} source ${src.id} must have a clean URL`);
    }

    for (const claim of doc.claims) {
      const deliveryMatch = claim.claim.detail.match(/delivery:\s*([a-z0-9-]+)/);
      assert.ok(
        deliveryMatch && VALID_DELIVERIES.has(deliveryMatch[1]),
        `Floor ${floor} claim ${claim.id} must include a valid #323 delivery classification`,
      );
    }
  }

  assert.equal(totalClaims, 77, "Floors 4-7 skills-magic ledgers contain 77 validated claims");
});

test("#356: Compiled Floors 4-7 project Carl and Donut skills with upsert progression and no duplicates", () => {
  const floor4End = compiledTimeline.floors.find((f) => f.ordinal === 4).endSequence;
  const f4State = projectState(compiledTimeline, floor4End);

  const carlExplosivesF4 = f4State.skills.filter(
    (s) => s.skillId === "skill-explosives-handling" && s.owner === "carl",
  );
  assert.equal(carlExplosivesF4.length, 1);
  assert.equal(carlExplosivesF4[0].rank, "Level 11");
  assert.equal(carlExplosivesF4[0].modifier, undefined);

  // Donut Floor 4 skills
  for (const skillId of ["skill-mascot", "skill-guinness", "skill-hover", "skill-love-vampire", "skill-queasy-resistance"]) {
    assert.ok(
      f4State.skills.some((s) => s.skillId === skillId && s.owner === "donut"),
      `Donut has ${skillId} by end of Floor 4`,
    );
  }

  // Floor 5 Carl skills
  const floor5End = compiledTimeline.floors.find((f) => f.ordinal === 5).endSequence;
  const f5State = projectState(compiledTimeline, floor5End);
  for (const skillId of ["skill-emberus-worship", "skill-sticky-feet-benefit", "skill-super-spreader-benefit"]) {
    assert.ok(
      f5State.skills.some((s) => s.skillId === skillId && s.owner === "carl"),
      `Carl has ${skillId} by end of Floor 5`,
    );
  }

  // Floor 6 Agent Provocateur upserts +2 modifier onto Carl's Explosives Handling without duplicating
  const floor6End = compiledTimeline.floors.find((f) => f.ordinal === 6).endSequence;
  const f6State = projectState(compiledTimeline, floor6End);
  const carlExplosivesF6 = f6State.skills.filter(
    (s) => s.skillId === "skill-explosives-handling" && s.owner === "carl",
  );
  assert.equal(carlExplosivesF6.length, 1, "Explosives Handling is upserted, not duplicated");
  assert.equal(carlExplosivesF6[0].rank, "Level 11");
  assert.equal(carlExplosivesF6[0].modifier, "+2");
  assert.ok(
    f6State.skills.some((s) => s.skillId === "skill-dangerous-explosives-handling" && s.owner === "carl" && s.modifier === "+2"),
  );

  // Floor 7 Viper Queen Spit Poison
  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const liveState = projectState(compiledTimeline, maxSeq);
  assert.ok(
    liveState.skills.some((s) => s.skillId === "skill-spit-poison" && s.owner === "donut"),
    "Donut has Spit Poison on Floor 7",
  );
});

test("#356: Compiled Floors 4-7 project Donut spell level-up progressions via upsert without duplicates", () => {
  // Hole: Level 1 -> Level 2 -> Level 3 on Floor 4
  const hole1 = projectState(compiledTimeline, seqOf("evt-f4-spell-hole-lvl1")).spells.filter(
    (s) => s.spellId === "spell-hole" && s.owner === "donut",
  );
  assert.equal(hole1.length, 1);
  assert.equal(hole1[0].level, 1);

  const hole2 = projectState(compiledTimeline, seqOf("evt-f4-spell-hole-lvl2")).spells.filter(
    (s) => s.spellId === "spell-hole" && s.owner === "donut",
  );
  assert.equal(hole2.length, 1);
  assert.equal(hole2[0].level, 2);

  const hole3 = projectState(compiledTimeline, seqOf("evt-f4-spell-hole-lvl3")).spells.filter(
    (s) => s.spellId === "spell-hole" && s.owner === "donut",
  );
  assert.equal(hole3.length, 1);
  assert.equal(hole3[0].level, 3);

  // Laundry Day: Level 1 -> 9 -> 12 -> 15 on Floor 6
  for (const [evtId, expectedLevel] of [
    ["evt-f6-spell-donut-laundry-day-lvl1", 1],
    ["evt-f6-spell-donut-laundry-day-lvl9", 9],
    ["evt-f6-spell-donut-laundry-day-lvl12", 12],
    ["evt-f6-spell-donut-laundry-day-lvl15", 15],
  ]) {
    const entries = projectState(compiledTimeline, seqOf(evtId)).spells.filter(
      (s) => s.spellId === "spell-laundry-day" && s.owner === "donut",
    );
    assert.equal(entries.length, 1, `Laundry Day has single entry at ${evtId}`);
    assert.equal(entries[0].level, expectedLevel);
  }

  // Live edge spells check
  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const liveSpells = projectState(compiledTimeline, maxSeq).spells;
  for (const spellId of [
    "spell-hole",
    "spell-astral-paw",
    "spell-wall-of-fire",
    "spell-standing-ovation",
    "spell-encore",
    "spell-fireball",
    "spell-all-eyes-on-me",
    "spell-laundry-day",
  ]) {
    assert.ok(
      liveSpells.some((s) => s.spellId === spellId && s.owner === "donut"),
      `Donut has ${spellId} at live edge`,
    );
  }
  const fireball = liveSpells.find((s) => s.spellId === "spell-fireball" && s.owner === "donut");
  assert.equal(fireball.level, 10);
  assert.equal(fireball.acquisitionSource.name, "Enchanted Obsidian Bracelet of the Raggle Rouser");
  assert.equal(fireball.manaCost, "0 MP");
  assert.equal(fireball.cooldown, "20 minutes");

  const wallOfFire = liveSpells.find((s) => s.spellId === "spell-wall-of-fire" && s.owner === "donut");
  assert.equal(wallOfFire.level, 1);
  assert.equal(wallOfFire.manaCost, "15 MP");
  assert.equal(wallOfFire.acquisitionSource.kind, "dungeon-book");

  const allEyesOnMe = liveSpells.find((s) => s.spellId === "spell-all-eyes-on-me" && s.owner === "donut");
  assert.equal(allEyesOnMe.manaCost, "0 MP");
  assert.equal(allEyesOnMe.acquisitionSource.name, "Sheet Music (Flawless Performance)");
});

test("#356: Compiled Floors 4-6 include Cookbook & Crafting milestones", () => {
  for (const evtId of [
    "evt-f4-crafting-studio-upgrade",
    "evt-f4-cookbook-acquired",
    "evt-f4-cookbook-secrecy-protocol",
    "evt-f4-crafting-sappers-table-lvl3",
    "evt-f5-crafting-surefire",
    "evt-f5-crafting-coffee-shop-author-kit",
    "evt-f6-crafting-sappers-table-lvl5",
    "evt-f6-cookbook-masquerade-plans",
  ]) {
    assert.ok(
      compiledTimeline.events.some((e) => e.id === evtId),
      `Compiled timeline contains crafting/cookbook event ${evtId}`,
    );
  }
});
