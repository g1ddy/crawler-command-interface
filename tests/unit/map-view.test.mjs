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

test("every Floor 1–3 map node references a valid compiled event ID and base image exists in public/maps/", () => {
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

test("deriveMapPresentation enforces strict fog-of-war without leaking later floors or undiscovered locations", () => {
  const enteredF1 = compiledTimeline.events.find((e) => e.id === "evt-f1-entered");
  const hoarderEvt = compiledTimeline.events.find((e) => e.id === "evt-f1-royal-court-hoarder");
  const exitF3 = compiledTimeline.events.find((e) => e.id === "evt-f3-floor-4-transition");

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

  // At Hoarder fight, entrance + tutorial guild + hoarder vault are discovered, later Floor 1 pins remain hidden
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

  // At Floor 3 exit, Floors 1, 2, and 3 are all charted and all 7 Floor 3 Over City landmarks are discovered
  const atF3Exit = deriveMapPresentation({
    events: compiledTimeline.events,
    sequence: exitF3.sequence,
  });
  assert.equal(atF3Exit.selectedFloor, 3);
  assert.deepEqual(
    atF3Exit.floorOptions.map((o) => o.floor),
    [1, 2, 3],
  );
  assert.equal(atF3Exit.discoveredNodes.length, 7);
  assert.equal(atF3Exit.discoveredRoutes.length, 6);
});
