import assert from "node:assert/strict";
import test from "node:test";

import { loadResearchClaimDocument } from "../../app/domain/research-loader.ts";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { projectState } from "../../app/domain/projection.ts";

const FLOORS = [5, 6, 7];
const LEDGER_FILES = ["broadcast-recaps-research.yaml", "messages-scratchpad-research.yaml"];
const VALID_DELIVERIES = new Set([
  "delivered-hud-notice",
  "viewer-broadcast",
  "personal-message-127",
  "non-carl-recipient",
  "timeline-event-only-unestablished",
]);

function seqOf(id) {
  const evt = compiledTimeline.events.find((e) => e.id === id);
  assert.ok(evt, `Event ${id} exists in compiled timeline`);
  return evt.sequence;
}

test("#358: All 6 Floors 5-7 Broadcasts, Leaderboards, Messages & Scratchpad ledgers validate against crawler-research/v1 schema", () => {
  let totalClaims = 0;

  for (const floor of FLOORS) {
    for (const file of LEDGER_FILES) {
      const doc = loadResearchClaimDocument(`data/raw/research/floor-${floor}/${file}`);
      assert.equal(doc.schemaVersion, "crawler-research/v1");
      assert.equal(doc.storyId, "dcc");
      assert.equal(doc.floor, floor);
      assert.ok(doc.sources.length > 0, `Floor ${floor} ${file} must have sources`);
      assert.ok(doc.claims.length > 0, `Floor ${floor} ${file} must have claims`);
      totalClaims += doc.claims.length;

      for (const src of doc.sources) {
        assert.match(src.url, /^https?:\/\/\S+$/, `Floor ${floor} ${file} source ${src.id} must have a clean URL`);
      }

      for (const claim of doc.claims) {
        const deliveryMatch = claim.claim.detail.match(/delivery:\s*([a-z0-9-]+)/);
        assert.ok(
          deliveryMatch && VALID_DELIVERIES.has(deliveryMatch[1]),
          `Floor ${floor} ${file} claim ${claim.id} must include a valid #323 delivery classification`,
        );
        assert.match(
          claim.claim.detail,
          /triggeredBy:\s*[^|]+/,
          `Floor ${floor} ${file} claim ${claim.id} must include triggeredBy`,
        );
      }
    }
  }

  assert.equal(totalClaims, 49, "Floors 5-7 broadcast/messages ledgers contain 49 validated claims");
});

test("#358: Compiled Floors 5-7 project full replay-aware Top-10 Leaderboards through Floor 7", () => {
  // Floor 5 Opening: #1 Lucia Mar, #2 Carl (L41, 1M)
  const f5Open = projectState(compiledTimeline, seqOf("evt-f5-leaderboard-opening")).leaderboard;
  assert.equal(f5Open.status, "official");
  assert.equal(f5Open.entries.length, 10);
  assert.equal(f5Open.entries[0].crawlerName, "Lucia Mar");
  assert.equal(f5Open.entries[1].crawlerName, "Carl");
  assert.equal(f5Open.entries[1].level, 41);
  assert.equal(f5Open.entries[1].bountyGold, 1000000);

  // Floor 5 Mid-Floor & Final: Popov bounty is 400,000g (x2), Carl rises to #1 (L47, 2M), chapters omitted when unstated
  const f5MidEvt = compiledTimeline.events.find((e) => e.id === "evt-f5-leaderboard-midfloor");
  assert.equal(f5MidEvt.position.chapter, undefined);
  const f5Mid = projectState(compiledTimeline, f5MidEvt.sequence).leaderboard;
  assert.equal(
    f5Mid.entries.find((e) => e.crawlerName === "Dmitri & Maxim Popov")?.bountyGold,
    400000,
  );

  const f5FinalEvt = compiledTimeline.events.find((e) => e.id === "evt-f5-leaderboard-final");
  assert.equal(f5FinalEvt.position.chapter, undefined);
  const f5Final = projectState(compiledTimeline, f5FinalEvt.sequence).leaderboard;
  assert.equal(f5Final.entries[0].crawlerName, "Carl");
  assert.equal(f5Final.entries[0].level, 47);
  assert.equal(f5Final.entries[0].bountyGold, 2000000);
  assert.equal(
    f5Final.entries.find((e) => e.crawlerName === "Dmitri & Maxim Popov")?.bountyGold,
    400000,
  );

  // Floor 6 Opening: #1 Carl (L54, 3M), #3 Prepotente (L55, 1.2M), #4 Princess Donut (L41, 900k), chapter omitted
  const f6OpenEvt = compiledTimeline.events.find((e) => e.id === "evt-f6-leaderboard-opening");
  assert.equal(f6OpenEvt.position.chapter, undefined);
  const f6Open = projectState(compiledTimeline, f6OpenEvt.sequence).leaderboard;
  assert.equal(f6Open.entries.length, 10);
  assert.equal(f6Open.entries[0].crawlerName, "Carl");
  assert.equal(f6Open.entries[0].level, 54);
  assert.equal(f6Open.entries[0].bountyGold, 3000000);
  assert.equal(f6Open.entries[2].crawlerName, "Prepotente");
  assert.equal(f6Open.entries[3].crawlerName, "Princess Donut");

  // Floor 7 Entry / Live edge: #1 Princess Donut, #3 Carl (1.6M)
  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const liveLb = projectState(compiledTimeline, maxSeq).leaderboard;
  assert.equal(liveLb.status, "official");
  assert.equal(liveLb.entries[0].rank, 1);
  assert.equal(liveLb.entries[0].crawlerName, "Princess Donut");
  assert.equal(liveLb.entries[1].rank, 3);
  assert.equal(liveLb.entries[1].crawlerName, "Carl");
  assert.equal(liveLb.entries[1].bountyGold, 1600000);
});

test("#358: Compiled Floors 5-7 project broadcast telemetry, guild/bubble chat channels, and messages", () => {
  const f5Entry = projectState(compiledTimeline, seqOf("evt-f5-broadcast-entry-telemetry"));
  assert.equal(f5Entry.broadcast.viewers, 1430000000000000000);
  assert.equal(f5Entry.broadcast.followers, 7000000000000000);

  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const liveState = projectState(compiledTimeline, maxSeq);
  assert.equal(liveState.broadcast.viewers, 512000000000000000000000);

  const channelIds = new Set(liveState.messages.channels.map((c) => c.channelId));
  assert.ok(channelIds.has("ch-f5-bubble-543"), "Floor 5 Bubble #543 chat channel unlocked");
  assert.ok(channelIds.has("ch-f6-guild-safehome-yolanda"), "Floor 6 Safehome Yolanda Guild chat unlocked");

  const msgIds = new Set(liveState.messages.entries.map((m) => m.messageId));
  for (const id of [
    "msg-f5-gwen-air-quadrant",
    "msg-f5-elle-emberus-alert",
    "msg-f6-katia-langley-wipeout",
    "msg-f6-carl-mordecai-prize",
  ]) {
    assert.ok(msgIds.has(id), `Live state includes message ${id}`);
  }
});
