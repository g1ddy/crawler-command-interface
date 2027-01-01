import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";

import { compileEvent } from "../../app/domain/compiler.ts";
import { compileRawFloorFiles } from "../../app/domain/raw-compiler.ts";
import { loadAllRawFloorDocuments } from "../../app/domain/raw-loader.ts";
import { projectState, projectObservations, projectCountdownState } from "../../app/domain/projection.ts";

// Frozen from the pre-#140 base commit (8e28a22) using the historical compiler output
// and historical projector. Generated timestamps are excluded from the timeline hash.
// Note: These hashes act as the approved semantic timeline and replay-projection baselines
// after removing the fabricated initial crawler identity in PR #302, adding sourced
// Floor 1 crawler registration (PR #338), sourced Floor 1-2 broadcast & floor-population
// observations/events (PR #340 / #322), sourced Floor 1-2 chat channel & message events (#127),
// and audited Floor 1-2 notificationDelivery annotations (#323, including Carl attribution for Trailblazing Crazy Cat Lady),
// and sourced Floor 1-2 ItemEquipped events for Carl's gear (#350),
// and sourced Floor 2 crafting provenance metadata on evt-f2-jug-o-boom-crafted (#128).
const SEMANTIC_TIMELINE_HASH = "439c5aab98e190b689ced32add9e0036b24c6989a3f0b3034f5320c2e2031cd3";
const REPLAY_PROJECTION_HASH = "8caead28055b76104acfa89ee7d13878b086aa6d68bd4f4045f87fb7b2e4ac64";

function canonicalKeyOrder(key, value) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.keys(value)
      .sort()
      .reduce((sorted, k) => {
        sorted[k] = value[k];
        return sorted;
      }, {});
  }
  return value;
}

function canonicalJson(value) {
  return JSON.stringify(value, canonicalKeyOrder);
}

function sha256(value) {
  return crypto.createHash("sha256").update(canonicalJson(value)).digest("hex");
}

function normalizeTimeline(timeline) {
  const normalized = structuredClone(timeline);
  delete normalized.timeline.createdAt;
  delete normalized.timeline.updatedAt;
  return normalized;
}

test("compileEvent generic identity compilation preserves non-specialized event payloads", () => {
  const mockDoc = {
    storyId: "test-story",
    floor: { ordinal: 1, title: "Floor 1", book: 1 },
  };
  const ctx = {
    seq: 42,
    pos: { floor: 1, book: 1, chapter: 2 },
    doc: mockDoc,
    itemsCatalog: new Map(),
    achCatalog: new Map(),
  };

  const rawEv = {
    id: "evt-f1-custom-1",
    order: 1,
    type: "PermanentEntitlementGranted",
    position: { floor: 1, book: 1, chapter: 2 },
    summary: "Granted entitlement",
    evidence: [{ sourceId: "src-official-text", confidence: "confirmed" }],
    entitlement: {
      id: "entitlement-1",
      name: "Special Royalty",
      description: "Test description",
    },
  };

  const compiled = compileEvent(rawEv, ctx);
  assert.equal(compiled.id, "evt-f1-custom-1");
  assert.equal(compiled.sequence, 42);
  assert.equal(compiled.type, "PermanentEntitlementGranted");
  assert.deepEqual(compiled.entitlement, rawEv.entitlement);
  assert.equal("order" in compiled, false);
});

test("re-compiling raw floor files matches the frozen pre-#140 semantic timeline", () => {
  const floor1And2Docs = loadAllRawFloorDocuments().filter((doc) => doc.floor.ordinal <= 2);
  const freshTimeline = compileRawFloorFiles(floor1And2Docs);

  assert.equal(
    sha256(normalizeTimeline(freshTimeline)),
    SEMANTIC_TIMELINE_HASH,
    "Compiled timeline semantics diverged from the semantic baseline."
  );
});

test("every reachable replay state matches the current projection contract", () => {
  const floor1And2Docs = loadAllRawFloorDocuments().filter((doc) => doc.floor.ordinal <= 2);
  const freshTimeline = compileRawFloorFiles(floor1And2Docs);
  const maxSequence = freshTimeline.events.at(-1).sequence;
  const replay = [];

  for (let sequence = 1; sequence <= maxSequence; sequence++) {
    replay.push({
      sequence,
      state: projectState(freshTimeline, sequence),
      observations: projectObservations(freshTimeline, sequence),
      countdown: projectCountdownState(freshTimeline, sequence, "all"),
    });
  }

  assert.equal(
    sha256(replay),
    REPLAY_PROJECTION_HASH,
    "Replay state, observation, or primary countdown projection diverged from the current contract."
  );
});
