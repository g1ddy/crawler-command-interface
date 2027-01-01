import assert from "node:assert/strict";
import test from "node:test";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { projectState } from "../../app/domain/projection.ts";
import {
  evaluateCanonCapabilities,
  findCapabilityUnlockBoundary,
} from "../../src/application/capabilities.ts";
import { deriveCookbookPresentation } from "../../src/features/cookbook/public.ts";

test("cookbook capability stays locked on Floors 1–3 and unlocks at Floor 4 Ch. 7 Prize Carousel acquisition", () => {
  const unlock = findCapabilityUnlockBoundary(compiledTimeline, "cookbook");
  assert.ok(unlock, "Expected a cookbook unlock boundary");
  assert.equal(unlock.floor, 4);
  assert.equal(unlock.book, 3);
  assert.equal(unlock.chapter, 7);

  const emptyObs = { broadcast: {}, inventory: {}, equipment: {}, crawler: {} };
  const beforeSeq = unlock.sequence - 1;
  const beforeState = projectState(compiledTimeline, beforeSeq);
  const beforeCaps = evaluateCanonCapabilities({
    state: beforeState,
    observations: emptyObs,
    events: compiledTimeline.events,
    sequence: beforeSeq,
  });
  assert.equal(beforeCaps.cookbook, false);

  const atState = projectState(compiledTimeline, unlock.sequence);
  const atCaps = evaluateCanonCapabilities({
    state: atState,
    observations: emptyObs,
    events: compiledTimeline.events,
    sequence: unlock.sequence,
  });
  assert.equal(atCaps.cookbook, true);
});

test("deriveCookbookPresentation threads marginalia replies, excludes reader-only Epilogue spoilers, and tracks scratchpad evolution", () => {
  const latestSeq = compiledTimeline.events.at(-1).sequence;
  const live = deriveCookbookPresentation({
    events: compiledTimeline.events,
    sequence: latestSeq,
  });

  // Floors 4-6 entries are revealed; Floors 8-9 remain hidden until those floors compile
  assert.ok(live.totalArchiveCount >= 25);
  assert.ok(live.totalReplyCount >= 10);
  assert.ok(live.archiveEntries.every((entry) => entry.floor <= 6));

  // Rosetta's 9th Ed. equippable backpacks entry attaches Allister (13th) & Forkith (20th) replies
  const rosettaEntry = live.archiveEntries.find((e) => e.id === "F4-CBK-ENT-004");
  assert.ok(rosettaEntry, "Expected Rosetta's Floor 4 Ch. 13 entry");
  assert.equal(rosettaEntry.author, "Rosetta Thagra");
  assert.equal(rosettaEntry.replies.length, 2);
  assert.deepEqual(
    rosettaEntry.replies.map((r) => r.author),
    ["Allister", "Forkith"],
  );

  // Strict Carl-POV firewall: Book 4 Epilogue reader-only Dr. P. Hu reveal (F5-CBK-DOS-006) is excluded
  const porthusDossier = live.authorDossiers.find((d) => d.author === "Porthus");
  assert.ok(porthusDossier);
  assert.equal(
    porthusDossier.dossierNotes.some((n) => n.id === "F5-CBK-DOS-006"),
    false,
  );

  // Floor 6 Ch. 64 split-drafts scratchpad state is active at Live
  assert.equal(live.scratchpadStatus.state, "split-drafts");
  assert.ok(live.carlEntries.length >= 4);

  // Edition sort mode orders ascending by edition number
  const byEdition = deriveCookbookPresentation({
    events: compiledTimeline.events,
    sequence: latestSeq,
    browseMode: "edition",
  });
  for (let i = 1; i < byEdition.archiveEntries.length; i++) {
    const prevEd = byEdition.archiveEntries[i - 1].edition ?? 999;
    const currEd = byEdition.archiveEntries[i].edition ?? 999;
    assert.ok(prevEd <= currEd);
  }

  // At Floor 4 unlock sequence, scratchpad is hidden-tab-2 and later Floor 5/6 entries are hidden
  const unlock = findCapabilityUnlockBoundary(compiledTimeline, "cookbook");
  assert.ok(unlock);
  const atUnlock = deriveCookbookPresentation({
    events: compiledTimeline.events,
    sequence: unlock.sequence,
  });
  assert.equal(atUnlock.scratchpadStatus.state, "hidden-tab-2");
  assert.equal(atUnlock.carlEntries.length, 0);
  assert.equal(atUnlock.archiveEntries.some((e) => e.floor >= 5), false);
});

test("Floor 4 Chapter 8 Cookbook entries stay hidden until evt-f4-cookbook-secrecy-protocol", () => {
  const secrecyEvent = compiledTimeline.events.find(
    (e) => e.id === "evt-f4-cookbook-secrecy-protocol",
  );
  assert.ok(secrecyEvent, "Expected evt-f4-cookbook-secrecy-protocol");

  const beforeSecrecy = deriveCookbookPresentation({
    events: compiledTimeline.events,
    sequence: secrecyEvent.sequence - 1,
  });
  assert.equal(beforeSecrecy.totalArchiveCount, 0);
  assert.equal(beforeSecrecy.totalReplyCount, 0);

  const atSecrecy = deriveCookbookPresentation({
    events: compiledTimeline.events,
    sequence: secrecyEvent.sequence,
  });
  assert.ok(atSecrecy.totalArchiveCount >= 3);
  assert.equal(atSecrecy.archiveEntries[0].id, "F4-CBK-ENT-001");
  assert.equal(atSecrecy.archiveEntries[0].revealSequence, secrecyEvent.sequence);
  assert.ok(
    atSecrecy.archiveEntries.every((entry) => entry.revealSequence >= secrecyEvent.sequence),
  );
});
