import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  FLOOR_MAP_DEFINITIONS,
  deriveMapPresentation,
} from "../../src/features/map/public.ts";
import {
  findCapabilityUnlockBoundary,
} from "../../src/application/capabilities.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../..");
const compiledTimeline = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, "data/compiled-timeline.json"), "utf8"),
);

test("every Floor 1–6 map node references a valid compiled event ID and base image exists in public/maps/", () => {
  assert.equal(FLOOR_MAP_DEFINITIONS.length, 6);
  const eventIds = new Set(compiledTimeline.events.map((e) => e.id));
  for (const def of FLOOR_MAP_DEFINITIONS) {
    const imgPath = path.join(REPO_ROOT, "public", def.imagePath);
    assert.ok(fs.existsSync(imgPath), `Missing map image: ${imgPath}`);
    assert.ok(def.nodes.length > 0, `Floor ${def.floor} should define map nodes`);
    for (const node of def.nodes) {
      assert.ok(
        eventIds.has(node.discoveredAtEventId),
        `Floor ${def.floor} node ${node.id} references unknown event ${node.discoveredAtEventId}`,
      );
      assert.ok(node.x >= 0 && node.x <= 100 && node.y >= 0 && node.y <= 100);
    }
  }
});

test("deriveMapPresentation enforces explicit floor-entry gating and fog-of-war across Floors 1–6", () => {
  const enteredF1 = compiledTimeline.events.find((e) => e.id === "evt-f1-entered");
  const earlyAccessF2 = compiledTimeline.events.find((e) => e.id === "evt-f2-early-access");
  const enteredF2 = compiledTimeline.events.find((e) => e.id === "evt-f2-entered");
  const hoarderEvt = compiledTimeline.events.find((e) => e.id === "evt-f1-royal-court-hoarder");
  const exitF6 = compiledTimeline.events.find((e) => e.id === "evt-f6-descended");

  const boundary = findCapabilityUnlockBoundary(compiledTimeline, "map");
  assert.equal(boundary?.sequence, enteredF1.sequence);

  // At Floor 1 entry, only Floor 1 exists in floorOptions and only the entrance pin is discovered
  const atEntry = deriveMapPresentation({
    events: compiledTimeline.events,
    sequence: enteredF1.sequence,
  });
  assert.equal(atEntry.selectedFloor, 1);
  assert.deepEqual(
    atEntry.floorOptions.map((o) => o.floor),
    [1],
  );
  assert.equal(atEntry.discoveredNodes.length, 1);
  assert.equal(atEntry.discoveredNodes[0].id, "f1-entrance");
  assert.equal(atEntry.discoveredRoutes.length, 0);

  // PR #384 regression: evt-f2-early-access must NOT expose Floor 2 before evt-f2-entered
  const atF2EarlyAccess = deriveMapPresentation({
    events: compiledTimeline.events,
    sequence: earlyAccessF2.sequence,
  });
  assert.equal(atF2EarlyAccess.currentReplayFloor, 1);
  assert.equal(atF2EarlyAccess.selectedFloor, 1);
  assert.deepEqual(
    atF2EarlyAccess.floorOptions.map((o) => o.floor),
    [1],
  );

  // At evt-f2-entered, Floor 2 unlocks and auto-selects
  const atF2Entry = deriveMapPresentation({
    events: compiledTimeline.events,
    sequence: enteredF2.sequence,
  });
  assert.equal(atF2Entry.currentReplayFloor, 2);
  assert.equal(atF2Entry.selectedFloor, 2);
  assert.deepEqual(
    atF2Entry.floorOptions.map((o) => o.floor),
    [1, 2],
  );

  // At Hoarder fight, entrance + tutorial guild + hoarder vault are discovered
  const atHoarder = deriveMapPresentation({
    events: compiledTimeline.events,
    sequence: hoarderEvt.sequence,
  });
  assert.equal(atHoarder.discoveredNodes.length, 3);
  assert.equal(atHoarder.discoveredRoutes.length, 2);
  assert.equal(
    atHoarder.discoveredNodes.find((n) => n.isCurrentLocation)?.id,
    "f1-hoarder-lair",
  );

  // At Floor 6 exit, Floors 1–6 are all charted and Floor 6 has all 7 landmarks & 6 routes
  const atF6Exit = deriveMapPresentation({
    events: compiledTimeline.events,
    sequence: exitF6.sequence,
  });
  assert.equal(atF6Exit.selectedFloor, 6);
  assert.deepEqual(
    atF6Exit.floorOptions.map((o) => o.floor),
    [1, 2, 3, 4, 5, 6],
  );
  assert.equal(atF6Exit.discoveredNodes.length, 7);
  assert.equal(atF6Exit.discoveredRoutes.length, 6);
});
