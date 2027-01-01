import assert from "node:assert/strict";
import test from "node:test";

import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { projectState } from "../../app/domain/projection.ts";
import { deriveMessagesPresentation } from "../../src/features/messages/public.ts";

test("deriveMessagesPresentation handles empty pre-unlock state cleanly", () => {
  const state = projectState(compiledTimeline, 1);
  const presentation = deriveMessagesPresentation({
    messages: state.messages,
    sequence: 1,
  });

  assert.equal(presentation.hasChannels, false);
  assert.equal(presentation.hasEntries, false);
  assert.equal(presentation.totalChannelCount, 0);
  assert.equal(presentation.totalMessageCount, 0);
  assert.equal(presentation.effectiveChannelId, "all");
  assert.equal(presentation.activeChannel, null);
  assert.deepEqual(presentation.threadGroups, []);
  assert.deepEqual(presentation.filterOptions, []);
  assert.equal(presentation.badgeLabel, "0 THREADS · 0 MESSAGES");
});

test("deriveMessagesPresentation synthesizes 1:1 threads, groups channels, and orders transcripts chronologically", () => {
  const latestSequence = compiledTimeline.events.at(-1).sequence;
  const state = projectState(compiledTimeline, latestSequence);

  const allView = deriveMessagesPresentation({
    messages: state.messages,
    sequence: latestSequence,
  });

  assert.ok(allView.hasChannels);
  assert.ok(allView.hasEntries);
  assert.equal(allView.effectiveFilter, "all");
  assert.equal(allView.effectiveChannelId, "all");
  assert.ok(allView.filterOptions.length > 1);

  // Thread groups cover party, rooms, direct, and admin
  assert.deepEqual(
    allView.threadGroups.map((g) => g.key),
    ["party", "rooms", "direct", "admin"],
  );

  // Transcript entries are ordered chronologically (oldest -> newest)
  for (let i = 1; i < allView.entries.length; i++) {
    assert.ok(allView.entries[i - 1].sequence <= allView.entries[i].sequence);
  }

  // Party Chat includes Mordecai after Floor 3 manager join
  const partyChannel = allView.channels.find((c) => c.channelId === "ch-party-royal-court");
  assert.ok(partyChannel);
  assert.equal(partyChannel.group, "party");
  assert.ok(partyChannel.participants.some((p) => p.includes("Mordecai")));

  // Zev's Floor 2 and Floor 4 PR admin messages unify under ch-admin-pr-zev
  const zevView = deriveMessagesPresentation({
    messages: state.messages,
    sequence: latestSequence,
    selectedChannelId: "ch-admin-pr-zev",
  });
  assert.equal(zevView.effectiveChannelId, "ch-admin-pr-zev");
  assert.equal(zevView.activeChannel?.kind, "admin-pr");
  assert.equal(zevView.entries.length, 3);
  assert.ok(zevView.entries.every((e) => e.channelId === "ch-admin-pr-zev"));

  // Mukta's Floor 2 Ch. 41 message is synthesized as an ephemeral one-way admin thread
  const muktaThread = allView.channels.find((c) => c.channelId === "ch-admin-ephemeral-mukta");
  assert.ok(muktaThread);
  assert.equal(muktaThread.group, "admin");
  assert.equal(muktaThread.isOneWay, true);
  assert.equal(muktaThread.isEphemeral, true);
  assert.equal(muktaThread.isSynthesized, true);

  // Filtering by admin-pr narrows channels and entries cleanly
  const adminView = deriveMessagesPresentation({
    messages: state.messages,
    sequence: latestSequence,
    filterChannelKind: "admin-pr",
  });
  assert.equal(adminView.effectiveFilter, "admin-pr");
  assert.ok(adminView.channels.every((c) => c.kind === "admin-pr"));
  assert.ok(adminView.entries.every((e) => e.channelKind === "admin-pr"));
  assert.equal(adminView.entries.length, 4);
});

test("deriveMessagesPresentation gates Brandon's deceased status to Floor 4 posthumous delivery", () => {
  const f3BrandonEvent = compiledTimeline.events.find(
    (e) => e.id === "evt-f3-msg-brandon-meadow-lark-progress",
  );
  const f4BrandonEvent = compiledTimeline.events.find(
    (e) => e.id === "evt-f4-msg-brandon-posthumous",
  );
  assert.ok(f3BrandonEvent && f4BrandonEvent);

  const f3State = projectState(compiledTimeline, f3BrandonEvent.sequence);
  const f3View = deriveMessagesPresentation({
    messages: f3State.messages,
    sequence: f3BrandonEvent.sequence,
    selectedChannelId: "ch-external-brandon",
  });
  assert.equal(f3View.activeChannel?.label, "Brandon");
  assert.equal(f3View.activeChannel?.isDeceased, false);

  const f4State = projectState(compiledTimeline, f4BrandonEvent.sequence);
  const f4View = deriveMessagesPresentation({
    messages: f4State.messages,
    sequence: f4BrandonEvent.sequence,
    selectedChannelId: "ch-external-brandon",
  });
  assert.equal(f4View.activeChannel?.isDeceased, true);
  assert.equal(f4View.activeChannel?.glyph, "✝");
  assert.equal(f4View.entries.length, 3);
});

test("deriveMessagesPresentation falls back to ALL when selected channel or filter has not unlocked yet", () => {
  const unlockEvent = compiledTimeline.events.find((e) => e.id === "evt-f1-chat-party-unlocked");
  assert.ok(unlockEvent);
  const state = projectState(compiledTimeline, unlockEvent.sequence);

  const presentation = deriveMessagesPresentation({
    messages: state.messages,
    sequence: unlockEvent.sequence,
    filterChannelKind: "admin-pr",
    selectedChannelId: "ch-admin-pr-zev",
  });

  assert.equal(presentation.effectiveFilter, "all");
  assert.equal(presentation.effectiveChannelId, "all");
  assert.equal(presentation.channels.length, 1);
  assert.equal(presentation.channels[0].channelId, "ch-party-royal-court");
  assert.equal(presentation.channels[0].isUnlockedAtCurrentSequence, true);
});
