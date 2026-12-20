import assert from "node:assert/strict";
import test from "node:test";
import {
  deriveCountdownEvidenceModalPresentation,
  deriveSequenceBadgePresentation,
  deriveTelemetryInspectorPresentation,
  deriveTimelineDiagnosticsPresentation,
  deriveTimelineEvidencePresentation,
  deriveTimelineHistoryPresentation,
} from "../../src/features/timeline/public.ts";

test("deriveSequenceBadgePresentation wraps narrative presentation cleanly", () => {
  const badge = deriveSequenceBadgePresentation("rule-changed");
  assert.equal(badge.group, "rules");
  assert.ok(badge.className.includes("sequence-badge"));
  assert.ok(badge.labelUpper.length > 0);
  assert.ok(badge.accessibleLabel.length > 0);
});

test("deriveTimelineHistoryPresentation reverses events without mutating input and filters generic logs", () => {
  const events = [
    {
      id: "e1",
      sequence: 10,
      type: "NarrativeEvent",
      kind: "rule-changed",
      category: "system",
      summary: "First rule",
      position: { floor: 1 },
      evidence: [{ sourceId: "s1", confidence: "confirmed" }],
    },
    {
      id: "e2",
      sequence: 20,
      type: "NarrativeEvent",
      kind: "floor-collapsed",
      category: "system",
      summary: "Floor collapsed",
      position: { floor: 1 },
      entities: ["Carl", "Donut"],
      evidence: [{ sourceId: "s2", locator: { section: "End" } }],
    },
  ];
  const recentLogs = [
    { sequence: 10, timestamp: "00:10", message: "Duplicate of narrative", category: "system" },
    { sequence: 15, timestamp: "00:15", message: "Generic event", category: "combat" },
  ];
  const sources = [{ id: "s1", title: "Book One" }];

  const result = deriveTimelineHistoryPresentation({
    events,
    sequence: 20,
    selectedFloorOrdinal: 1,
    recentLogs,
    sources,
  });

  assert.deepEqual(result.entries.map((entry) => entry.sequence), [20, 10]);
  assert.equal(result.entries[0].isTerminal, true);
  assert.equal(result.entries[0].entitiesLabel, "Entities: Carl, Donut");
  assert.equal(result.entries[0].sources[0].label, "SOURCE: s2 · End · SOURCED");
  assert.equal(result.entries[1].sources[0].label, "SOURCE: Book One · CONFIRMED");
  assert.deepEqual(result.genericLogs.map((log) => log.sequence), [15]);
});

test("deriveTimelineDiagnosticsPresentation filters events and computes marker percentages", () => {
  const events = [
    { id: "e1", sequence: 0, type: "NarrativeEvent", kind: "rule-changed", category: "system", summary: "Rule 1" },
    { id: "e2", sequence: 100, type: "ItemAcquired", category: "loot", summary: "Loot 1" },
  ];
  const observations = [
    { id: "o1", sequence: 50, kind: "stat", evidence: [] },
  ];

  const all = deriveTimelineDiagnosticsPresentation({
    events,
    observations,
    selectedSequence: 0,
    minSequence: 0,
    maxSequence: 100,
    filterCategory: "all",
    feedMode: "all",
    semanticFilter: "all",
    showObservationMarkers: true,
  });
  assert.equal(all.eventMarkers.length, 2);
  assert.equal(all.eventMarkers[0].percent, 0);
  assert.equal(all.eventMarkers[1].percent, 100);
  assert.equal(all.observationMarkers.length, 1);
  assert.equal(all.observationMarkers[0].percent, 50);

  const rulesOnly = deriveTimelineDiagnosticsPresentation({
    events,
    observations,
    selectedSequence: 0,
    minSequence: 0,
    maxSequence: 100,
    filterCategory: "all",
    feedMode: "events-only",
    semanticFilter: "rules",
    showObservationMarkers: true,
  });
  assert.equal(rulesOnly.eventMarkers.length, 1);
  assert.equal(rulesOnly.observationMarkers.length, 0);
});

test("deriveCountdownEvidenceModalPresentation formats header, metadata, and reference points", () => {
  const result = deriveCountdownEvidenceModalPresentation({
    title: "Floor Collapse",
    floor: 1,
    formattedLabel: "2 days remaining",
    lifecycleStatus: "active",
    status: "stated",
    basis: "explicit-source",
    confidence: "confirmed",
    remainingSeconds: 172800,
    activationOffset: -10,
    note: "Quoted from announcement.",
    referencePoints: [
      {
        sequence: 12,
        remainingSeconds: 172800,
        activationOffset: -10,
        evidence: [{ sourceId: "book-1", confidence: "confirmed" }],
      },
    ],
  });

  assert.equal(result.heading, "FLOOR COLLAPSE (FLOOR 1)");
  assert.equal(result.lifecycleStatusUpper, "ACTIVE");
  assert.equal(result.statusUpper, "STATED");
  assert.equal(result.rawRemainingLabel, "172,800s");
  assert.equal(result.activationOffsetLabel, "-10s");
  assert.equal(result.references.length, 1);
  assert.equal(result.references[0].headerLabel, "Reference #1: Sequence #12");
});

test("deriveTelemetryInspectorPresentation discriminates numeric, item, and equipment observations with semantic tone", () => {
  const sources = [{ id: "book-1", title: "Book One" }];
  const numeric = deriveTelemetryInspectorPresentation(
    {
      key: "Strength",
      value: 24,
      status: "stated",
      basis: "direct-observation",
      sequence: 5,
      referenceObservationIds: ["obs-1"],
      evidence: [{ sourceId: "book-1", confidence: "confirmed" }],
    },
    sources,
  );
  assert.equal(numeric.keyLabel, "Strength");
  assert.equal(numeric.statusTone, "positive");
  assert.equal(numeric.valueKindLabel, "OBSERVED VALUE");
  assert.equal(numeric.evidenceItems[0].sourceTitle, "Book One");

  const item = deriveTelemetryInspectorPresentation(
    {
      itemInstanceId: "inst-1",
      present: false,
      status: "estimated",
      basis: "interpolated",
      sequence: 6,
      referenceObservationIds: [],
      evidence: [],
    },
    sources,
  );
  assert.equal(item.keyLabel, "Inventory Item inst-1");
  assert.equal(item.statusTone, "warning");
  assert.equal(item.valueKindLabel, "ITEM PRESENCE");
  assert.equal(item.valueLabel, "ABSENT");

  const equip = deriveTelemetryInspectorPresentation(
    {
      slot: "TORSO",
      itemInstanceId: null,
      status: "stated",
      basis: "direct-observation",
      sequence: 7,
      referenceObservationIds: [],
      evidence: [],
    },
    sources,
  );
  assert.equal(equip.keyLabel, "Equipment Slot TORSO");
  assert.equal(equip.valueKindLabel, "EQUIPPED INSTANCE");
  assert.equal(equip.valueLabel, "EMPTY");
});

test("deriveTimelineEvidencePresentation builds all four telemetry sections", () => {
  const result = deriveTimelineEvidencePresentation({
    condition: { currentHealth: { key: "currentHealth", value: 100, status: "stated", basis: "direct", sequence: 1, referenceObservationIds: [], evidence: [] } },
    attributes: { Strength: { key: "Strength", value: 15, status: "stated", basis: "direct", sequence: 1, referenceObservationIds: [], evidence: [] } },
    xpProgress: { xp: { key: "xp", value: 500, status: "stated", basis: "direct", sequence: 1, referenceObservationIds: [], evidence: [] } },
    broadcast: { viewers: { key: "viewers", value: 1000, status: "stated", basis: "direct", sequence: 1, referenceObservationIds: [], evidence: [] } },
    floor: { activeCrawlers: { key: "activeCrawlers", value: 12000, status: "stated", basis: "direct", sequence: 1, referenceObservationIds: [], evidence: [] } },
    inventory: { "inst-1": { itemInstanceId: "inst-1", present: true, status: "stated", basis: "direct", sequence: 1, referenceObservationIds: [], evidence: [] } },
    equipment: { TORSO: { slot: "TORSO", itemInstanceId: null, status: "stated", basis: "direct", sequence: 1, referenceObservationIds: [], evidence: [] } },
  });

  assert.equal(result.conditionAndAttributes.length, 2);
  assert.equal(result.xpAndBroadcast.length, 2);
  assert.equal(result.floorMetrics.length, 1);
  assert.equal(result.floorMetrics[0].label, "Active Crawlers");
  assert.equal(result.inventoryAndEquipment.length, 2);
  assert.equal(result.inventoryAndEquipment[0].valueText, "PRESENT");
  assert.equal(result.inventoryAndEquipment[1].valueText, "EMPTY");
});
