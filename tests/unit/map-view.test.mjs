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

test("all nine Floor 1–9 map assets exist and every Floors 1–7 node references a valid compiled event ID", () => {
  assert.equal(FLOOR_MAP_DEFINITIONS.length, 9);
  const eventIds = new Set(compiledTimeline.events.map((e) => e.id));
  for (const def of FLOOR_MAP_DEFINITIONS) {
    const imgPath = path.join(REPO_ROOT, "public", def.imagePath);
    assert.ok(fs.existsSync(imgPath), `Missing map image: ${imgPath}`);
    if (def.floor <= 7) {
      assert.ok(def.nodes.length > 0, `Floor ${def.floor} should define map nodes`);
    }
    for (const node of def.nodes) {
      assert.ok(
        eventIds.has(node.discoveredAtEventId),
        `Floor ${def.floor} node ${node.id} references unknown event ${node.discoveredAtEventId}`,
      );
      assert.ok(node.x >= 0 && node.x <= 100 && node.y >= 0 && node.y <= 100);
    }
  }
});

test("deriveMapPresentation enforces explicit floor-entry gating and fog-of-war across Floors 1–7 while keeping Floors 8–9 hidden", () => {
  const enteredF1 = compiledTimeline.events.find((e) => e.id === "evt-f1-entered");
  const earlyAccessF2 = compiledTimeline.events.find((e) => e.id === "evt-f2-early-access");
  const enteredF2 = compiledTimeline.events.find((e) => e.id === "evt-f2-entered");
  const hoarderEvt = compiledTimeline.events.find((e) => e.id === "evt-f1-royal-court-hoarder");
  const collapseF7 = compiledTimeline.events.find((e) => e.id === "evt-f7-collapsed");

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

  // At Floor 7 collapse, Floors 1–7 are charted, Floor 7 auto-selects with 5 nodes & 4 routes, and Floors 8–9 stay hidden
  const atF7Collapse = deriveMapPresentation({
    events: compiledTimeline.events,
    sequence: collapseF7.sequence,
  });
  assert.equal(atF7Collapse.selectedFloor, 7);
  assert.deepEqual(
    atF7Collapse.floorOptions.map((o) => o.floor),
    [1, 2, 3, 4, 5, 6, 7],
  );
  assert.equal(atF7Collapse.discoveredNodes.length, 5);
  assert.equal(atF7Collapse.discoveredRoutes.length, 4);
});
