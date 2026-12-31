import assert from "node:assert/strict";
import fs from "node:fs";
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

test("#357: All 4 Floors 4-7 Achievements, Quests & Titles ledgers validate against crawler-research/v1 schema", () => {
  let totalClaims = 0;

  for (const floor of FLOORS) {
    const doc = loadResearchClaimDocument(
      `data/raw/research/floor-${floor}/achievements-quests-titles-research.yaml`,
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
      assert.match(
        claim.claim.detail,
        /triggeredBy:\s*[^|]+/,
        `Floor ${floor} claim ${claim.id} must preserve triggeredBy causation`,
      );
      assert.match(
        claim.claim.detail,
        /grantsReward:\s*[^|]+/,
        `Floor ${floor} claim ${claim.id} must preserve grantsReward causation`,
      );
    }
  }

  assert.equal(totalClaims, 98, "Floors 4-7 achievements-quests-titles ledgers contain 98 validated claims");
});

test("#357: Compiled Floors 4-7 project achievements with reward-box causation across Floors 4-7", () => {
  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const liveState = projectState(compiledTimeline, maxSeq);
  const catalogAchievements = JSON.parse(
    fs.readFileSync("data/raw/catalogs/achievements.json", "utf8"),
  );
  const achCatalog = new Map(catalogAchievements.map((a) => [a.id, a]));

  assert.equal(catalogAchievements.length, 98, "Catalog contains 42 Floors 1-3 + 56 Floors 4-7 achievements (including confirmed Collective Bargaining)");

  const unlockedIds = new Set(liveState.achievements.map((a) => a.achievementId));

  const expectedAchievements = [
    ["achievement-f4-indomitable", "legendary"],
    ["achievement-f4-smushed-for-daddy", "platinum"],
    ["achievement-f5-the-quarry-sees-another-spring", "gold"],
    ["achievement-f5-janet-jackson-s-nipple", "platinum"],
    ["achievement-f6-the-hand-that-claws-the-master-x35", "gold"],
    ["achievement-f6-apex-predator", "celestial"],
    ["achievement-f7-fuck-this-floor", "platinum"],
    ["achievement-f7-pacifist", "gold"],
  ];

  for (const [achId, expectedRarity] of expectedAchievements) {
    assert.ok(unlockedIds.has(achId), `Live state includes unlocked achievement ${achId}`);
    const entry = achCatalog.get(achId);
    assert.ok(entry, `Catalog defines ${achId}`);
    assert.ok(
      entry.reward.some((r) => r.kind === "box" && r.rarity === expectedRarity),
      `${achId} carries ${expectedRarity} reward box causation`,
    );
  }
});

test("#357: Compiled Floors 4-7 project canonical quest lifecycles and live statuses", () => {
  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const liveState = projectState(compiledTimeline, maxSeq);
  const questById = new Map(liveState.quests.map((q) => [q.questId, q]));

  assert.equal(questById.get("quest-levi-is-on-the-menu")?.status, "completed");
  assert.equal(questById.get("quest-bubble-543-quadrant-conquest")?.status, "completed");
  assert.equal(questById.get("quest-stay-out-of-city-hall")?.status, "completed");
  assert.equal(questById.get("quest-free-wynne-from-his-bondage")?.status, "failed");
  assert.equal(questById.get("quest-squeeze-out-the-juice-box")?.status, "completed");
  assert.equal(questById.get("quest-the-gate-of-the-feral-gods")?.status, "completed");
  assert.equal(questById.get("quest-the-dumber-of-the-flunkies")?.status, "completed");
  assert.equal(questById.get("quest-get-orthrus")?.status, "failed");
  assert.equal(questById.get("quest-the-vengeance-of-the-daughter-part-one-of-two")?.status, "completed");
  assert.equal(questById.get("quest-the-vengeance-of-the-daughter-part-two-of-two")?.status, "completed");
  assert.equal(questById.get("quest-the-creeping-apocalypse")?.status, "failed");

  // Multi-floor Emberus Deity Quests remain active past Floor 7
  assert.equal(questById.get("quest-find-out-who-killed-my-son")?.status, "active");
  assert.equal(questById.get("quest-kill-hellik")?.status, "active");
});

test("#357: Compiled Floors 4-7 preserve Title grants and award-causation events", () => {
  for (const evtId of [
    "evt-f4-f4-ttl-001",
    "evt-f4-f4-ttl-002",
    "evt-f4-f4-awd-001",
    "evt-f5-f5-ttl-001",
    "evt-f6-f6-ttl-001",
    "evt-f6-f6-ttl-002",
    "evt-f6-f6-ttl-003",
    "evt-f7-f7-awd-001",
  ]) {
    assert.ok(
      compiledTimeline.events.some((e) => e.id === evtId),
      `Compiled timeline includes title/award event ${evtId}`,
    );
  }
});
