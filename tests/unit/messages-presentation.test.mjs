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
  assert.equal(presentation.effectiveChannelId, null);
  assert.equal(presentation.activeChannel, null);
  assert.deepEqual(presentation.threadGroups, []);
  assert.deepEqual(presentation.filterOptions, []);
  assert.equal(presentation.badgeLabel, "0 THREADS · 0 MESSAGES");
});

test("deriveMessagesPresentation defaults to an active thread, strips redundant prefixes, and builds bubble metadata", () => {
  const latestSequence = compiledTimeline.events.at(-1).sequence;
  const state = projectState(compiledTimeline, latestSequence);

  const defaultView = deriveMessagesPresentation({
    messages: state.messages,
    sequence: latestSequence,
  });

  assert.ok(defaultView.hasChannels);
  assert.ok(defaultView.hasEntries);
  assert.equal(defaultView.effectiveFilter, "all");
  // Thread-first: always selects an active thread (Party Chat first)
  assert.equal(defaultView.effectiveChannelId, "ch-party-royal-court");
  assert.equal(defaultView.activeChannel?.label, "The Royal Court of Princess Donut");
  assert.equal(defaultView.activeChannel?.subtitleTag, undefined);
  assert.ok(defaultView.filterOptions.length > 1);

  // Thread groups cover party, rooms, direct, and admin
  assert.deepEqual(
    defaultView.threadGroups.map((g) => g.key),
    ["party", "rooms", "direct", "admin"],
  );

  // Transcript entries are scoped to the active thread and ordered chronologically (oldest -> newest)
  assert.ok(defaultView.entries.every((e) => e.channelId === "ch-party-royal-court"));
  for (let i = 1; i < defaultView.entries.length; i++) {
    assert.ok(defaultView.entries[i - 1].sequence <= defaultView.entries[i].sequence);
  }

  // Outgoing Carl messages use "sent" bubble variant with initials
  assert.equal(defaultView.entries[0].bubbleVariant, "sent");
  assert.equal(defaultView.entries[0].senderInitials, "CD");

  // Party Chat includes Mordecai after Floor 3 manager join
  const partyChannel = defaultView.channels.find((c) => c.channelId === "ch-party-royal-court");
  assert.ok(partyChannel);
  assert.ok(partyChannel.participants.some((p) => p.includes("Mordecai")));

  // Zev's Floor 2 and Floor 4 PR admin messages unify under ch-admin-pr-zev with clean prefix-free label
  const zevView = deriveMessagesPresentation({
    messages: state.messages,
    sequence: latestSequence,
    selectedChannelId: "ch-admin-pr-zev",
  });
  assert.equal(zevView.effectiveChannelId, "ch-admin-pr-zev");
  assert.equal(zevView.activeChannel?.label, "Zev (Borant Outreach)");
  assert.equal(zevView.activeChannel?.kind, "admin-pr");
  assert.equal(zevView.entries.length, 3);
  assert.ok(zevView.entries.every((e) => e.channelId === "ch-admin-pr-zev"));
  assert.ok(zevView.entries.every((e) => e.bubbleVariant === "received"));

  // Mukta's Floor 2 Ch. 41 message is synthesized as an ephemeral one-way admin thread
  const muktaThread = defaultView.channels.find((c) => c.channelId === "ch-admin-ephemeral-mukta");
  assert.ok(muktaThread);
  assert.equal(muktaThread.group, "admin");
  assert.equal(muktaThread.isOneWay, true);
  assert.equal(muktaThread.isEphemeral, true);
  assert.equal(muktaThread.isSynthesized, true);
  assert.match(muktaThread.composerStatusText, /replies disabled/i);

  // Filtering by admin-pr narrows channels and auto-selects the first admin thread
  const adminView = deriveMessagesPresentation({
    messages: state.messages,
    sequence: latestSequence,
    filterChannelKind: "admin-pr",
  });
  assert.equal(adminView.effectiveFilter, "admin-pr");
  assert.ok(adminView.channels.every((c) => c.kind === "admin-pr"));
  assert.equal(adminView.effectiveChannelId, "ch-admin-pr-zev");
  assert.ok(adminView.entries.every((e) => e.channelKind === "admin-pr"));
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
  assert.match(f4View.activeChannel?.composerStatusText ?? "", /archived final thread/i);
  assert.equal(f4View.entries.length, 3);
});

test("deriveMessagesPresentation falls back to first unlocked thread when selected channel or filter has not unlocked yet", () => {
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
  assert.equal(presentation.effectiveChannelId, "ch-party-royal-court");
  assert.equal(presentation.channels.length, 1);
  assert.equal(presentation.channels[0].channelId, "ch-party-royal-court");
  assert.equal(presentation.channels[0].isUnlockedAtCurrentSequence, true);
});
