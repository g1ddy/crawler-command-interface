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
  assert.deepEqual(presentation.filterOptions, []);
  assert.equal(presentation.badgeLabel, "0 CHANNELS · 0 MESSAGES");
});

test("deriveMessagesPresentation projects Floor 1-3 channels, newest-first log, ephemeral/one-way flags, and channel filters", () => {
  const latestSequence = compiledTimeline.events.at(-1).sequence;
  const state = projectState(compiledTimeline, latestSequence);

  const allView = deriveMessagesPresentation({
    messages: state.messages,
    sequence: latestSequence,
  });

  assert.ok(allView.hasChannels);
  assert.ok(allView.hasEntries);
  assert.equal(allView.effectiveFilter, "all");
  assert.ok(allView.filterOptions.length > 1);

  // Entries are ordered newest-first (descending sequence)
  for (let i = 1; i < allView.entries.length; i++) {
    assert.ok(allView.entries[i - 1].sequence >= allView.entries[i].sequence);
  }

  // Party Chat includes Mordecai after Floor 3 manager join
  const partyChannel = allView.channels.find((c) => c.channelId === "ch-party-royal-court");
  assert.ok(partyChannel);
  assert.ok(partyChannel.participants.some((p) => p.includes("Mordecai")));

  // Mukta's Floor 2 Ch. 41 message preserves one-way + ephemeral semantics
  const muktaMsg = allView.entries.find((e) => e.messageId === "msg-f2-mukta-transport");
  assert.ok(muktaMsg);
  assert.equal(muktaMsg.isOneWay, true);
  assert.equal(muktaMsg.isEphemeral, true);
  assert.equal(muktaMsg.directionLabel, "ONE-WAY");
  assert.equal(muktaMsg.verbatimTextKnown, false);

  // Filtering by admin-pr narrows channels and entries cleanly
  const adminView = deriveMessagesPresentation({
    messages: state.messages,
    sequence: latestSequence,
    filterChannelKind: "admin-pr",
  });
  assert.equal(adminView.effectiveFilter, "admin-pr");
  assert.ok(adminView.channels.every((c) => c.kind === "admin-pr"));
  assert.ok(adminView.entries.every((e) => e.channelKind === "admin-pr"));
  assert.ok(adminView.entries.length >= 2);
});

test("deriveMessagesPresentation falls back to ALL when selected channel filter has not unlocked at current sequence", () => {
  const unlockEvent = compiledTimeline.events.find((e) => e.id === "evt-f1-chat-party-unlocked");
  assert.ok(unlockEvent);
  const state = projectState(compiledTimeline, unlockEvent.sequence);

  const presentation = deriveMessagesPresentation({
    messages: state.messages,
    sequence: unlockEvent.sequence,
    filterChannelKind: "admin-pr",
  });

  assert.equal(presentation.effectiveFilter, "all");
  assert.equal(presentation.channels.length, 1);
  assert.equal(presentation.channels[0].channelId, "ch-party-royal-court");
  assert.equal(presentation.channels[0].isUnlockedAtCurrentSequence, true);
});
