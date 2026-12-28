import assert from "node:assert/strict";
import test from "node:test";

import { loadResearchClaimDocument } from "../../app/domain/research-loader.ts";

const FLOORS = [4, 5, 6, 7];
const REQUIRED_CONCEPTS = [
  "floor-boundary",
  "collapse-countdown",
  "floor-population",
  "floor-rule",
  "narrative-anchor",
];
const VALID_DELIVERIES = new Set([
  "delivered-hud-notice",
  "viewer-broadcast",
  "personal-message-127",
  "non-carl-recipient",
  "timeline-event-only-unestablished",
]);

test("#354: All 4 Floors 4-7 Floor System & Narrative Spine ledgers validate against crawler-research/v1 schema", () => {
  let totalClaims = 0;

  for (const floor of FLOORS) {
    const doc = loadResearchClaimDocument(
      `data/raw/research/floor-${floor}/floor-system-spine-research.yaml`,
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

    const seenConcepts = new Set();
    for (const claim of doc.claims) {
      const conceptMatch = claim.claim.detail.match(/concept:\s*([a-z0-9-]+)/);
      assert.ok(conceptMatch, `Floor ${floor} claim ${claim.id} must have a concept tag`);
      seenConcepts.add(conceptMatch[1]);

      const deliveryMatch = claim.claim.detail.match(/delivery:\s*([a-z0-9-]+)/);
      assert.ok(
        deliveryMatch && VALID_DELIVERIES.has(deliveryMatch[1]),
        `Floor ${floor} claim ${claim.id} must include a valid #323 delivery classification`,
      );
    }

    for (const concept of REQUIRED_CONCEPTS) {
      assert.ok(
        seenConcepts.has(concept),
        `Floor ${floor} ledger must cover concept "${concept}"`,
      );
    }
  }

  assert.equal(totalClaims, 54, "Floors 4-7 floor-system-spine ledgers contain 54 validated claims");
});

test("#354: Floors 4-7 population handoffs and initial collapse countdowns are consistent across ledgers", () => {
  const byFloor = Object.fromEntries(
    FLOORS.map((floor) => [
      floor,
      loadResearchClaimDocument(
        `data/raw/research/floor-${floor}/floor-system-spine-research.yaml`,
      ),
    ]),
  );

  assert.match(byFloor[4].claims.find((c) => c.id === "F4-POP-001").claim.summary, /389,441/);
  assert.match(byFloor[4].claims.find((c) => c.id === "F4-POP-002").claim.summary, /178,887/);
  assert.match(byFloor[5].claims.find((c) => c.id === "F5-POP-001").claim.summary, /178,887/);
  assert.match(byFloor[5].claims.find((c) => c.id === "F5-POP-002").claim.summary, /85,223/);
  assert.match(byFloor[6].claims.find((c) => c.id === "F6-POP-001").claim.summary, /85,223/);
  assert.match(byFloor[6].claims.find((c) => c.id === "F6-POP-003").claim.summary, /38,532/);
  assert.match(byFloor[7].claims.find((c) => c.id === "F7-POP-001").claim.summary, /38,532/);

  assert.match(byFloor[4].claims.find((c) => c.id === "F4-TIME-001").claim.summary, /10 days/i);
  assert.match(byFloor[5].claims.find((c) => c.id === "F5-TIME-001").claim.summary, /15-day/i);
  assert.match(byFloor[6].claims.find((c) => c.id === "F6-TIME-001").claim.summary, /17-day/i);
  assert.match(byFloor[7].claims.find((c) => c.id === "F7-TIME-001").claim.summary, /20 days/i);
});

test("#354: Compiled timeline includes Floors 4-7 spines, collapse countdowns, and floor population telemetry", async () => {
  const { compiledTimeline } = await import("../../app/domain/fixtures/compiled-timeline.ts");
  const { projectCountdownState, projectObservations } = await import("../../app/domain/projection.ts");

  assert.deepEqual(
    compiledTimeline.floors.map((f) => f.ordinal),
    [1, 2, 3, 4, 5, 6, 7],
  );

  const expectedTitles = {
    4: "The Iron Tangle",
    5: "The Bubbles",
    6: "The Hunting Grounds",
    7: "The Great Race",
  };
  const expectedEntryPop = { 4: 389441, 5: 178887, 6: 85223, 7: 38532 };
  const expectedEntryTimer = { 4: 864000, 5: 1296000, 6: 1468800, 7: 1728000 };

  for (const ordinal of FLOORS) {
    const floor = compiledTimeline.floors.find((f) => f.ordinal === ordinal);
    assert.ok(floor, `Floor ${ordinal} present in compiledTimeline.floors`);
    assert.equal(floor.title, expectedTitles[ordinal]);

    const cd = projectCountdownState(compiledTimeline, floor.startSequence, ordinal);
    assert.equal(cd?.id, `countdown-floor-${ordinal}-collapse`);
    assert.equal(cd?.remainingSeconds, expectedEntryTimer[ordinal]);

    const obs = projectObservations(compiledTimeline, floor.startSequence);
    assert.equal(obs.floor.remainingCrawlers?.value, expectedEntryPop[ordinal]);
  }
});

