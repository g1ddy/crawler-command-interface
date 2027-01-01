import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { loadResearchClaimDocument } from "../../app/domain/research-loader.ts";
import { projectObservationValue } from "../../app/domain/observations.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../..");

test("all nine Floors 1–9 crawler-status-research.yaml ledgers validate cleanly", () => {
  let totalClaims = 0;
  for (let floor = 1; floor <= 9; floor++) {
    const ledgerPath = path.join(
      REPO_ROOT,
      `data/raw/research/floor-${floor}/crawler-status-research.yaml`,
    );
    const doc = loadResearchClaimDocument(ledgerPath);
    assert.equal(doc.floor, floor);
    assert.ok(doc.sources.length > 0, `Floor ${floor} should have sources`);
    assert.ok(doc.claims.length > 0, `Floor ${floor} should have claims`);
    totalClaims += doc.claims.length;
  }
  assert.equal(totalClaims, 113);
});

test("compiled timeline includes Floor 4–6 crawler status backfill (Ring unequip/re-equip, Level 44, STR 100)", () => {
  const timeline = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, "data/compiled-timeline.json"), "utf8"),
  );

  const ringEquipF4 = timeline.events.find((e) => e.id === "evt-f4-ring-divine-suffering-equipped");
  const ringUnequipF4 = timeline.events.find((e) => e.id === "evt-f4-ring-divine-suffering-unequipped");
  const ringEquipF6 = timeline.events.find((e) => e.id === "evt-f6-ring-divine-suffering-equipped");
  assert.ok(ringEquipF4 && ringUnequipF4 && ringEquipF6);
  assert.ok(ringEquipF4.sequence < ringUnequipF4.sequence);
  assert.ok(ringUnequipF4.sequence < ringEquipF6.sequence);

  const lvl41 = timeline.events.find((e) => e.id === "evt-f4-carl-level-41");
  const lvl44 = timeline.events.find((e) => e.id === "evt-f5-carl-level-44");
  const midFloorLb = timeline.events.find((e) => e.id === "evt-f5-leaderboard-midfloor");
  const lvl47 = timeline.events.find((e) => e.id === "evt-f5-carl-level-47");
  assert.ok(lvl41 && lvl44 && midFloorLb && lvl47);
  assert.equal(lvl44.level, 44);
  assert.ok(
    lvl41.sequence < lvl44.sequence &&
      lvl44.sequence < midFloorLb.sequence &&
      midFloorLb.sequence < lvl47.sequence,
  );

  const str100Evt = timeline.events.find((e) => e.id === "evt-f6-carl-str-100");
  assert.ok(str100Evt);
  const projectedStr = projectObservationValue(
    timeline,
    str100Evt.sequence,
    "crawler-attributes.Strength",
  );
  assert.equal(projectedStr?.value, 100);
});
