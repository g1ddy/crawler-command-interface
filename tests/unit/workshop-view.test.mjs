import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { projectState, projectObservations } from "../../app/domain/projection.ts";
import {
  evaluateCanonCapabilities,
  findCapabilityUnlockBoundary,
} from "../../src/application/capabilities.ts";
import {
  deriveWorkshopPresentation,
  filterWorkshopRecipes,
} from "../../src/features/workshop/public.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../..");
const compiledTimeline = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, "data/compiled-timeline.json"), "utf8"),
);

test("workshop capability stays locked on Floors 1–3 field crafting and unlocks at Floor 4 Ch. 4 Sapper's Table placement", () => {
  const placedEvt = compiledTimeline.events.find((e) => e.id === "evt-f4-sappers-table-placed");
  assert.ok(placedEvt, "evt-f4-sappers-table-placed must exist");

  const boundary = findCapabilityUnlockBoundary(compiledTimeline, "workshop");
  assert.ok(boundary);
  assert.equal(boundary.sequence, placedEvt.sequence);
  assert.equal(boundary.floor, 4);
  assert.equal(boundary.book, 3);
  assert.equal(boundary.chapter, 4);

  const beforeSeq = placedEvt.sequence - 1;
  const beforeCaps = evaluateCanonCapabilities({
    state: projectState(compiledTimeline, beforeSeq),
    observations: projectObservations(compiledTimeline, beforeSeq),
    events: compiledTimeline.events,
    sequence: beforeSeq,
  });
  assert.equal(beforeCaps.workshop, false);

  const atCaps = evaluateCanonCapabilities({
    state: projectState(compiledTimeline, placedEvt.sequence),
    observations: projectObservations(compiledTimeline, placedEvt.sequence),
    events: compiledTimeline.events,
    sequence: placedEvt.sequence,
  });
  assert.equal(atCaps.workshop, true);
});

test("deriveWorkshopPresentation upgrades Sapper's Table across replay and filters crafted recipes", () => {
  const placedEvt = compiledTimeline.events.find((e) => e.id === "evt-f4-sappers-table-placed");
  const lvl3Evt = compiledTimeline.events.find((e) => e.id === "evt-f4-crafting-sappers-table-lvl3");
  const lvl4Evt = compiledTimeline.events.find((e) => e.id === "evt-f5-crafting-sappers-table-lvl4");
  const finalSeq = compiledTimeline.events[compiledTimeline.events.length - 1].sequence;

  const atPlaced = deriveWorkshopPresentation({
    events: compiledTimeline.events,
    inventory: projectState(compiledTimeline, placedEvt.sequence).inventory,
    sequence: placedEvt.sequence,
  });
  assert.equal(atPlaced.stations[0].levelLabel, "LVL 1 · PLACED");

  const atLvl3 = deriveWorkshopPresentation({
    events: compiledTimeline.events,
    inventory: projectState(compiledTimeline, lvl3Evt.sequence).inventory,
    sequence: lvl3Evt.sequence,
  });
  assert.equal(atLvl3.stations[0].levelLabel, "LVL 3 · INFUSION UNLOCKED");

  const atLvl4 = deriveWorkshopPresentation({
    events: compiledTimeline.events,
    inventory: projectState(compiledTimeline, lvl4Evt.sequence).inventory,
    sequence: lvl4Evt.sequence,
  });
  assert.equal(atLvl4.stations[0].levelLabel, "LVL 4");

  const atFinal = deriveWorkshopPresentation({
    events: compiledTimeline.events,
    inventory: projectState(compiledTimeline, finalSeq).inventory,
    sequence: finalSeq,
  });
  assert.equal(atFinal.stations[0].levelLabel, "LVL 5 · ADVANCED BOMBER'S STUDIO");
  assert.equal(atFinal.counts.all, 11);
  assert.equal(atFinal.counts["field-crafted"], 2);
  assert.equal(atFinal.counts["sappers-table"], 7);
  assert.equal(atFinal.counts["other-tables"], 2);

  const sappersOnly = filterWorkshopRecipes(atFinal.recipes, "sappers-table");
  assert.equal(sappersOnly.length, 7);
  const banger = sappersOnly.find((r) => r.eventId === "evt-f5-banger-spheres-crafted");
  assert.ok(banger);
  assert.equal(banger.inputs, undefined);
});
