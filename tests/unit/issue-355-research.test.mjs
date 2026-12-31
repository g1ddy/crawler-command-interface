import assert from "node:assert/strict";
import test from "node:test";

import { loadResearchClaimDocument } from "../../app/domain/research-loader.ts";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { projectState } from "../../app/domain/projection.ts";

const FLOORS = [4, 5, 6, 7];
const VALID_DELIVERIES = new Set([
  "delivered-hud-notice",
  "viewer-broadcast",
  "personal-message-127",
  "non-carl-recipient",
  "timeline-event-only-unestablished",
]);

test("#355: All 4 Floors 4-7 Party, Pets & Companions ledgers validate against crawler-research/v1 schema", () => {
  let totalClaims = 0;

  for (const floor of FLOORS) {
    const doc = loadResearchClaimDocument(
      `data/raw/research/floor-${floor}/party-pets-companions-research.yaml`,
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

    for (const claim of doc.claims) {
      const deliveryMatch = claim.claim.detail.match(/delivery:\s*([a-z0-9-]+)/);
      assert.ok(
        deliveryMatch && VALID_DELIVERIES.has(deliveryMatch[1]),
        `Floor ${floor} claim ${claim.id} must include a valid #323 delivery classification`,
      );
    }
  }

  assert.equal(totalClaims, 56, "Floors 4-7 party-pets-companions ledgers contain 56 validated claims");
});

test("#355: Compiled Floors 4-7 project formal Party roster transitions (Katia join/leave, Prepotente merge/leave) without polluting with allies", () => {
  const seqOf = (id) => {
    const evt = compiledTimeline.events.find((e) => e.id === id);
    assert.ok(evt, `Event ${id} exists in compiled timeline`);
    return evt.sequence;
  };

  // Floor 4 & 5: Katia Grim is a formal member alongside Donut (leader) and Carl
  const floor5End = compiledTimeline.floors.find((f) => f.ordinal === 5).endSequence;
  const f5Party = projectState(compiledTimeline, floor5End).party;
  assert.deepEqual(
    f5Party.members.map((m) => [m.crawlerId, m.role]),
    [
      ["crawler-donut", "leader"],
      ["crawler-carl", "member"],
      ["crawler-katia", "member"],
    ],
  );

  // Floor 6 Ch. 21: Katia formally leaves to lead Team Katia
  const afterKatiaLeft = projectState(compiledTimeline, seqOf("evt-f6-katia-party-left")).party;
  assert.deepEqual(
    afterKatiaLeft.members.map((m) => [m.crawlerId, m.role]),
    [
      ["crawler-donut", "leader"],
      ["crawler-carl", "member"],
    ],
  );

  // Floor 6 Ch. 77: Prepotente joins and automatically assumes Party Leader
  const afterPrepotenteJoined = projectState(compiledTimeline, seqOf("evt-f6-prepotente-party-joined")).party;
  assert.deepEqual(
    afterPrepotenteJoined.members.map((m) => [m.crawlerId, m.role]),
    [
      ["crawler-donut", "member"],
      ["crawler-carl", "member"],
      ["crawler-prepotente", "leader"],
    ],
  );

  // Floor 7 (live edge): Prepotente leaves, reverting leadership to Princess Donut
  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const liveParty = projectState(compiledTimeline, maxSeq).party;
  assert.deepEqual(
    liveParty.members.map((m) => [m.crawlerId, m.role]),
    [
      ["crawler-donut", "leader"],
      ["crawler-carl", "member"],
    ],
  );
});

test("#355: Compiled Floors 4-7 project Mongo's level progression, saddle equipment, and Floor 6-7 stowed deployment", () => {
  const floor4End = compiledTimeline.floors.find((f) => f.ordinal === 4).endSequence;
  const mongoF4 = projectState(compiledTimeline, floor4End).pets.find((p) => p.petId === "pet-mongo");
  assert.equal(mongoF4.level, 26);
  assert.ok(mongoF4.equippedItems.some((item) => item.name === "Enchanted Mongoliensis Saddle" && item.slot === "BACK"));

  const floor5End = compiledTimeline.floors.find((f) => f.ordinal === 5).endSequence;
  const mongoF5 = projectState(compiledTimeline, floor5End).pets.find((p) => p.petId === "pet-mongo");
  assert.equal(mongoF5.level, 33);
  assert.equal(mongoF5.condition?.status, "Healthy");

  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const mongoLive = projectState(compiledTimeline, maxSeq).pets.find((p) => p.petId === "pet-mongo");
  assert.equal(mongoLive.level, 34);
  assert.equal(mongoLive.deployment, "stored");
  assert.deepEqual(
    mongoLive.equippedItems.map((i) => i.name),
    [
      "Enchanted Fang Caps",
      "Location Collar",
      "Enchanted Mongoliensis Saddle",
      "Enchanted Teeth Caps (+15% Speed, +15% STR)",
    ],
  );
});

test("#355: PartyMemberLeft rejects unknown newLeaderCrawlerId in validation and preserves leader role in reducer", async () => {
  const { validateCrawlerTimeline } = await import("../../app/domain/validation.ts");
  const { applyPartyMemberLeft } = await import("../../app/domain/projection/party.ts");

  // 1. Reducer guard: invalid newLeaderCrawlerId does not demote existing leader
  const state = {
    party: {
      partyId: "party-royal-court",
      name: "The Royal Court of Princess Donut",
      members: [
        { crawlerId: "crawler-donut", name: "Princess Donut", role: "leader" },
        { crawlerId: "crawler-carl", name: "Carl", role: "member" },
        { crawlerId: "crawler-katia", name: "Katia Grim", role: "member" },
      ],
    },
  };
  applyPartyMemberLeft(state, {
    type: "PartyMemberLeft",
    crawlerId: "crawler-katia",
    newLeaderCrawlerId: "crawler-ghost",
  });
  assert.deepEqual(
    state.party.members.map((m) => [m.crawlerId, m.role]),
    [
      ["crawler-donut", "leader"],
      ["crawler-carl", "member"],
    ],
  );

  // 2. Domain validation rejects PartyMemberLeft pointing to a non-remaining member
  const invalidDoc = structuredClone(compiledTimeline);
  const leaveEvent = invalidDoc.events.find((e) => e.id === "evt-f7-prepotente-party-left");
  assert.ok(leaveEvent, "evt-f7-prepotente-party-left exists in compiled timeline");
  leaveEvent.newLeaderCrawlerId = "crawler-ghost";

  const result = validateCrawlerTimeline(invalidDoc);
  assert.equal(result.valid, false);
  assert.ok(
    result.errors.some((err) => err.includes("crawler-ghost") && err.includes("newLeaderCrawlerId")),
    `Expected invalid newLeaderCrawlerId error, got: ${result.errors.join("; ")}`,
  );
});

