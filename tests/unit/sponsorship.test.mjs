import assert from "node:assert/strict";
import test from "node:test";

import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { projectObservations, projectState } from "../../app/domain/projection.ts";
import { applyBroadcastUpdated } from "../../app/domain/projection/broadcast.ts";
import { createInitialState } from "../../app/domain/projection/helpers.ts";
import { deriveRatingsPresentation } from "../../src/features/ratings/public.ts";

function seqOf(id) {
  const evt = compiledTimeline.events.find((e) => e.id === id);
  assert.ok(evt, `Event ${id} exists in compiled timeline`);
  return evt.sequence;
}

test("#125: sponsorInterest is never fabricated as false when source does not establish it", () => {
  const state = createInitialState();
  assert.equal(state.broadcast.sponsorInterest, undefined);

  applyBroadcastUpdated(state, { viewers: 50000, followers: 1200 });
  assert.equal(state.broadcast.viewers, 50000);
  assert.equal(state.broadcast.sponsorInterest, undefined);

  applyBroadcastUpdated(state, { sponsorInterest: true });
  assert.equal(state.broadcast.sponsorInterest, true);

  // Subsequent broadcast update without sponsorInterest retains explicit true rather than resetting
  applyBroadcastUpdated(state, { viewers: 60000 });
  assert.equal(state.broadcast.sponsorInterest, true);
});

test("#125: Floors 1-3 have zero sponsorship relationships and Ratings hides Sponsorship panel before Floor 4 Ch. 11", () => {
  for (const floorOrdinal of [1, 2, 3]) {
    const floorEnd = compiledTimeline.floors.find((f) => f.ordinal === floorOrdinal).endSequence;
    const state = projectState(compiledTimeline, floorEnd);
    assert.equal(state.sponsorships.length, 0, `Floor ${floorOrdinal} must have zero sponsorships`);

    const pres = deriveRatingsPresentation({
      observations: projectObservations(compiledTimeline, floorEnd).broadcast,
      leaderboard: state.leaderboard,
      sponsorships: state.sponsorships,
      party: state.party,
      isLive: false,
      sequence: floorEnd,
    });
    assert.equal(pres.sponsorship, undefined, `Floor ${floorOrdinal} Ratings must omit Sponsorship panel`);
  }
});

test("#125: Floors 4-7 project explicit Slot 1-3 sponsorship lifecycle including Valtay voiding and The Plenty replacement", () => {
  // Floor 4 Ch. 11: Valtay wins Carl Slot 1
  const f4ValtaySeq = seqOf("evt-f4-sponsorship-carl-valtay");
  const f4ValtayState = projectState(compiledTimeline, f4ValtaySeq);
  assert.equal(f4ValtayState.sponsorships.length, 1);
  assert.equal(f4ValtayState.sponsorships[0].sponsorName, "Valtay Corporation");
  assert.equal(f4ValtayState.sponsorships[0].slot, 1);
  assert.equal(f4ValtayState.sponsorships[0].status, "active");

  // Floor 5 End: Carl has 2/3 active slots (Valtay, OIPAN); Donut has 2/3; Katia has 2/3
  const f5End = compiledTimeline.floors.find((f) => f.ordinal === 5).endSequence;
  const f5Pres = deriveRatingsPresentation({
    observations: projectObservations(compiledTimeline, f5End).broadcast,
    sponsorships: projectState(compiledTimeline, f5End).sponsorships,
    isLive: false,
    sequence: f5End,
  });
  assert.equal(f5Pres.sponsorship?.activeSlotsByRecipient.carl, 2);
  assert.equal(f5Pres.sponsorship?.activeSlotsByRecipient.donut, 2);
  assert.equal(f5Pres.sponsorship?.activeSlotsByRecipient.katia, 2);

  // Floor 6 Ch. 19: Valtay voided mid-Floor 6 -> Carl temporarily drops from 3/3 to 2/3 active slots
  const voidedSeq = seqOf("evt-f6-sponsorship-carl-valtay-voided");
  const voidedPres = deriveRatingsPresentation({
    observations: projectObservations(compiledTimeline, voidedSeq).broadcast,
    sponsorships: projectState(compiledTimeline, voidedSeq).sponsorships,
    isLive: false,
    sequence: voidedSeq,
  });
  assert.equal(voidedPres.sponsorship?.activeSlotsByRecipient.carl, 2);
  const voidedValtay = voidedPres.sponsorship?.entries.find(
    (e) => e.sponsorshipId === "spon-carl-s1-valtay",
  );
  assert.equal(voidedValtay?.status, "voided");

  // Floor 6 Ch. 41 & Live Edge (Floor 7): The Plenty restores Carl to 3/3 active slots while Valtay remains in voided history
  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const livePres = deriveRatingsPresentation({
    observations: projectObservations(compiledTimeline, maxSeq).broadcast,
    sponsorships: projectState(compiledTimeline, maxSeq).sponsorships,
    isLive: true,
    sequence: maxSeq,
  });
  assert.equal(livePres.sponsorship?.activeSlotsByRecipient.carl, 3);
  assert.equal(livePres.sponsorship?.activeSlotsByRecipient.donut, 3);
  assert.equal(livePres.sponsorship?.activeSlotsByRecipient.katia, 3);
  assert.equal(livePres.sponsorship?.countsByFilter.carl, 4, "Carl has 3 active + 1 voided contract");

  const liveCarlActive = livePres.sponsorship.entries
    .filter((e) => e.recipient === "carl" && e.status === "active")
    .map((e) => [e.slot, e.sponsorName]);
  assert.deepEqual(liveCarlActive, [
    [1, "The Plenty"],
    [2, "Open Intellect Pacifist Action Network (OIPAN)"],
    [3, "The Apothecary"],
  ]);

  const liveDonutSlot1 = livePres.sponsorship.entries.find(
    (e) => e.recipient === "donut" && e.slot === 1,
  );
  assert.equal(liveDonutSlot1?.sponsorName, "Empress D'nadia");
});
