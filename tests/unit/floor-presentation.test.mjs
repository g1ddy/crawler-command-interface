import assert from "node:assert/strict";
import test from "node:test";
import { deriveFloorRulesPresentation } from "../../src/features/floor/public.ts";

const sources = [
  { id: "book-1", title: "Dungeon Crawler Carl" },
];

const events = [
  {
    id: "e1",
    sequence: 10,
    type: "NarrativeEvent",
    kind: "rule-changed",
    category: "system",
    summary: "Safe rooms close after 24 hours.",
    position: { floor: 1 },
    evidence: [{ sourceId: "book-1", locator: { chapter: 4, section: "Announcement" } }],
  },
  {
    id: "e2",
    sequence: 25,
    type: "NarrativeEvent",
    kind: "rule-changed",
    category: "system",
    summary: "Floor 2 introduces stairwells.",
    position: { floor: 2 },
    evidence: [{ sourceId: "missing-source" }],
  },
  {
    id: "e3",
    sequence: 30,
    type: "NarrativeEvent",
    kind: "boss-defeated",
    category: "combat",
    summary: "Not a rule change.",
    position: { floor: 1 },
    evidence: [],
  },
];

test("deriveFloorRulesPresentation filters rule-changed events bounded by sequence and floor and resolves source titles", () => {
  const floor1 = deriveFloorRulesPresentation({
    events,
    sequence: 30,
    selectedFloorOrdinal: 1,
    sources,
  });

  assert.equal(floor1.entries.length, 1);
  assert.equal(floor1.entries[0].sequence, 10);
  assert.equal(floor1.entries[0].summary, "Safe rooms close after 24 hours.");
  assert.equal(floor1.entries[0].sources[0].label, "SOURCE: Dungeon Crawler Carl · Announcement");

  const allFloors = deriveFloorRulesPresentation({
    events,
    sequence: 30,
    selectedFloorOrdinal: "all",
    sources,
  });
  assert.equal(allFloors.entries.length, 2);
  assert.equal(allFloors.entries[1].sources[0].label, "SOURCE: missing-source");
});

test("deriveFloorRulesPresentation provides replay-bounded empty message before any rule change", () => {
  const empty = deriveFloorRulesPresentation({
    events,
    sequence: 5,
    selectedFloorOrdinal: 1,
    sources,
  });

  assert.equal(empty.entries.length, 0);
  assert.equal(
    empty.emptyMessage,
    "No rule changes sourced in this floor scope at or before Sequence #5.",
  );
});
