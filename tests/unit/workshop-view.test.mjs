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

  const placedState = projectState(compiledTimeline, placedEvt.sequence);
  const atPlaced = deriveWorkshopPresentation({
    events: compiledTimeline.events,
    inventory: placedState.inventory,
    skills: placedState.skills,
    sequence: placedEvt.sequence,
  });
  assert.equal(atPlaced.stations[0].levelLabel, "LVL 1 · PLACED");
  assert.ok(atPlaced.stations[0].capabilities?.includes("Proximity Triggers"));
  assert.ok(!atPlaced.stations[0].capabilities?.includes("Summoning Traps"));

  const lvl3State = projectState(compiledTimeline, lvl3Evt.sequence);
  const atLvl3 = deriveWorkshopPresentation({
    events: compiledTimeline.events,
    inventory: lvl3State.inventory,
    skills: lvl3State.skills,
    sequence: lvl3Evt.sequence,
  });
  assert.equal(atLvl3.stations[0].levelLabel, "LVL 3 · INFUSION UNLOCKED");
  assert.ok(atLvl3.stations[0].capabilities?.includes("Potion-to-bomb Infusion"));

  const lvl4State = projectState(compiledTimeline, lvl4Evt.sequence);
  const atLvl4 = deriveWorkshopPresentation({
    events: compiledTimeline.events,
    inventory: lvl4State.inventory,
    skills: lvl4State.skills,
    sequence: lvl4Evt.sequence,
  });
  assert.equal(atLvl4.stations[0].levelLabel, "LVL 4");
  assert.ok(atLvl4.stations[0].capabilities?.includes("Surefire guided & trap options"));

  const finalState = projectState(compiledTimeline, finalSeq);
  const atFinal = deriveWorkshopPresentation({
    events: compiledTimeline.events,
    inventory: finalState.inventory,
    skills: finalState.skills,
    sequence: finalSeq,
  });
  assert.equal(atFinal.stations[0].levelLabel, "LVL 5 · ADVANCED BOMBER'S STUDIO");
  assert.ok(atFinal.stations[0].capabilities?.includes("Summoning Traps"));

  const skillNames = atFinal.skills.map((s) => s.name);
  assert.ok(skillNames.includes("Trap Engineer"));
  assert.ok(skillNames.includes("Find Trap"));
  assert.ok(skillNames.includes("Backfire"));
  assert.ok(skillNames.includes("Explosives Handling"));
  assert.equal(atFinal.skills.find((s) => s.name === "Trap Engineer")?.roleTag, "TRAP");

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
