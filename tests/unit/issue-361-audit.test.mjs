import assert from "node:assert/strict";
import test from "node:test";

import { loadResearchClaimDocument } from "../../app/domain/research-loader.ts";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { projectState } from "../../app/domain/projection.ts";

function eventById(id) {
  const evt = compiledTimeline.events.find((e) => e.id === id);
  assert.ok(evt, `Expected compiled event ${id}`);
  return evt;
}

function seqOf(id) {
  return eventById(id).sequence;
}

test("#361: All 4 Floors 4-7 Chronology & Dependency Audit ledgers validate against crawler-research/v1 schema", () => {
  let totalClaims = 0;
  for (const floor of [4, 5, 6, 7]) {
    const doc = loadResearchClaimDocument(
      `data/raw/research/floor-${floor}/chronology-dependency-audit-research.yaml`,
    );
    assert.equal(doc.schemaVersion, "crawler-research/v1");
    assert.equal(doc.storyId, "dcc");
    assert.equal(doc.floor, floor);
    assert.ok(doc.sources.length > 0);
    assert.ok(doc.claims.length > 0);
    totalClaims += doc.claims.length;
  }
  assert.equal(totalClaims, 65, "Floors 4-7 chronology audit ledgers contain 65 validated claims");
});

test("#361: Zero orphan or forward causationId and itemInstanceId references across compiled timeline", () => {
  const seqById = new Map(compiledTimeline.events.map((e) => [e.id, e.sequence]));
  const acquiredSeqByInstance = new Map();

  for (const evt of compiledTimeline.events) {
    if (evt.causationId) {
      const causeSeq = seqById.get(evt.causationId);
      assert.ok(causeSeq !== undefined, `Event ${evt.id} has orphan causationId ${evt.causationId}`);
      assert.ok(
        causeSeq < evt.sequence,
        `Event ${evt.id} (seq ${evt.sequence}) must occur after causationId ${evt.causationId} (seq ${causeSeq})`,
      );
    }
    if ((evt.type === "ItemAcquired" || evt.type === "ItemCrafted") && evt.item?.instanceId) {
      if (!acquiredSeqByInstance.has(evt.item.instanceId)) {
        acquiredSeqByInstance.set(evt.item.instanceId, evt.sequence);
      }
    }
    if ((evt.type === "ItemEquipped" || evt.type === "ItemConsumed") && evt.itemInstanceId) {
      const acqSeq = acquiredSeqByInstance.get(evt.itemInstanceId);
      if (acqSeq !== undefined) {
        assert.ok(
          acqSeq <= evt.sequence,
          `${evt.type} ${evt.id} (seq ${evt.sequence}) references itemInstanceId ${evt.itemInstanceId} before acquisition (seq ${acqSeq})`,
        );
      }
    }
  }
});

test("#361: Floor 4 messages, broadcast telemetry, and Floors 4-7 equipment & level progression project to live edge", () => {
  // Floor 4 messages compiled
  for (const msgId of [
    "evt-f4-msg-brandon-posthumous",
    "evt-f4-msg-elle-stranded",
    "evt-f4-msg-sledge-chat",
    "evt-f4-msg-zev-pr-warning",
    "evt-f4-msg-donita-grace-stop24",
  ]) {
    assert.equal(eventById(msgId).type, "MessageReceived");
  }

  // Floor 4 broadcast telemetry progression
  assert.equal(projectState(compiledTimeline, seqOf("evt-f4-broadcast-start-telemetry")).broadcast.viewers, 43100000000000000);
  assert.equal(projectState(compiledTimeline, seqOf("evt-f4-broadcast-8d18h-telemetry")).broadcast.viewers, 50200000000000000);
  assert.equal(projectState(compiledTimeline, seqOf("evt-f4-broadcast-6d23h-telemetry")).broadcast.viewers, 123800000000000000);
  assert.equal(projectState(compiledTimeline, seqOf("evt-f4-broadcast-ep21-telemetry")).broadcast.viewers, 974100000000000000);

  // Level progression across Floors 4-7 (27 -> 34 -> 41 -> 47 -> 54)
  assert.equal(projectState(compiledTimeline, seqOf("evt-f4-carl-level-34")).crawler.level, 34);
  assert.equal(projectState(compiledTimeline, seqOf("evt-f4-carl-level-41")).crawler.level, 41);
  assert.equal(projectState(compiledTimeline, seqOf("evt-f5-carl-level-47")).crawler.level, 47);

  const liveState = projectState(compiledTimeline, compiledTimeline.events.at(-1).sequence);
  assert.equal(liveState.crawler.level, 54);
  assert.equal(liveState.crawler.class, "Compensated Anarchist (Agent Provocateur)");
  assert.ok(liveState.achievements.some((a) => a.achievementId === "achievement-f6-what-big-muscles-you-have"));
  assert.ok(liveState.achievements.some((a) => a.achievementId === "achievement-f7-collective-bargaining"));
});

test("#361: Cross-domain chapter anchors and Floor 7 13-step sequence are strictly ordered", () => {
  // Floor 4
  assert.equal(eventById("evt-f4-f4-ach-004").position.chapter, 2);
  assert.ok(seqOf("evt-f4-mongo-saddle-acquired") < seqOf("evt-f4-mongo-saddle-equipped"));
  assert.ok(seqOf("evt-f4-ring-divine-suffering-equipped") < seqOf("evt-f4-skill-carl-marked-for-death"));

  // Floor 5
  assert.equal(eventById("evt-f5-f5-ach-001").position.chapter, 1);
  assert.ok(seqOf("evt-f5-toe-ring-leprous-equipped") < seqOf("evt-f5-skill-carl-sticky-feet"));
  assert.ok(seqOf("evt-f5-toe-ring-leprous-equipped") < seqOf("evt-f5-skill-carl-super-spreader"));
  assert.ok(seqOf("evt-f5-f5-qst-012") < seqOf("evt-f5-f5-qst-013"));
  assert.equal(eventById("evt-f5-f5-qst-005").position.chapter, 29);

  // Floor 6
  assert.equal(eventById("evt-f6-f6-ach-001").position.chapter, 4);
  assert.equal(eventById("evt-f6-f6-ach-003").position.chapter, 6);
  const allEyesOnMe = eventById("evt-f6-spell-donut-all-eyes-on-me");
  assert.equal(allEyesOnMe.position.chapter, 74);
  assert.match(allEyesOnMe.summary, /Chapter 74/);
  assert.ok(allEyesOnMe.evidence.every((ev) => ev.locator?.chapter === 74));
  assert.ok(seqOf("evt-f6-pawnas-tears-consumed") < seqOf("evt-f6-spell-donut-laundry-day-lvl15"));

  // Floor 7 exact sequence: entry -> Viper Queen / Spit Poison -> Prepotente leaves -> shatter achievements -> collapse
  assert.ok(seqOf("evt-f7-entered") < seqOf("evt-f7-leaderboard-entry"));
  assert.ok(seqOf("evt-f7-leaderboard-entry") < seqOf("evt-f7-skill-donut-spit-poison"));
  assert.ok(seqOf("evt-f7-skill-donut-spit-poison") < seqOf("evt-f7-prepotente-party-left"));
  assert.ok(seqOf("evt-f7-prepotente-party-left") < seqOf("evt-f7-f7-ach-001"));
  const collectiveBargaining = eventById("evt-f7-f7-ach-003");
  assert.ok(collectiveBargaining.evidence.some((ev) => ev.sourceId === "src-penguin-uk-sample" && ev.confidence === "confirmed"));
  assert.ok(seqOf("evt-f7-f7-ach-003") < seqOf("evt-f7-collapsed"));
});
