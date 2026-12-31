import assert from "node:assert/strict";
import test from "node:test";

import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { projectState, projectObservations } from "../../app/domain/projection.ts";
import { deriveRatingsPresentation } from "../../src/features/ratings/public.ts";

function seqOf(id) {
  const evt = compiledTimeline.events.find((e) => e.id === id);
  assert.ok(evt, `Event ${id} exists in compiled timeline`);
  return evt.sequence;
}

test("#364: Top-10 Leaderboard is absent before Floor 3 Epilogue and projects draft -> Ep. 16 -> Ep. 21 snapshots across replay", () => {
  const draftSeq = seqOf("evt-f3-leaderboard-draft");
  const ep16Seq = seqOf("evt-f4-leaderboard-ep16");
  const ep21Seq = seqOf("evt-f4-leaderboard-ep21");

  // 1. Before Floor 3 Epilogue: leaderboard is absent
  const beforeDraft = projectState(compiledTimeline, draftSeq - 1);
  assert.equal(beforeDraft.leaderboard, undefined);

  // 2. Floor 3 Epilogue: Odette's Leaked Draft (no bounties yet)
  const atDraft = projectState(compiledTimeline, draftSeq);
  const draftPres = deriveRatingsPresentation({
    observations: projectObservations(compiledTimeline, draftSeq).broadcast,
    leaderboard: atDraft.leaderboard,
    party: atDraft.party,
    isLive: false,
    sequence: draftSeq,
  });
  assert.equal(draftPres.leaderboard?.status, "draft");
  assert.equal(draftPres.leaderboard?.statusLabel, "DRAFT");
  assert.equal(draftPres.leaderboard?.hasBounties, false);
  assert.equal(draftPres.leaderboard?.entries.length, 10);
  const draftCarl = draftPres.leaderboard.entries.find((e) => e.crawlerId === "crawler-carl");
  assert.equal(draftCarl?.rank, 6);
  assert.equal(draftCarl?.levelLabel, "Lvl 27");
  assert.equal(draftCarl?.isCarl, true);

  // 3. Floor 4 Ch. 3: Episode 16 First Official Top-10 (with bounties)
  const atEp16 = projectState(compiledTimeline, ep16Seq);
  const ep16Pres = deriveRatingsPresentation({
    observations: projectObservations(compiledTimeline, ep16Seq).broadcast,
    leaderboard: atEp16.leaderboard,
    party: atEp16.party,
    isLive: false,
    sequence: ep16Seq,
  });
  assert.equal(ep16Pres.leaderboard?.status, "official");
  assert.equal(ep16Pres.leaderboard?.hasBounties, true);
  assert.equal(ep16Pres.leaderboard?.entries[0].crawlerName, "Lucia Mar");
  assert.equal(ep16Pres.leaderboard?.entries[0].bountyLabel, "1,000,000 g");

  // 4. Late Floor 4: Episode 21 Official Top-10 (Carl #3, Donut #4, Katia #8, Popov #9 tied)
  const atEp21 = projectState(compiledTimeline, ep21Seq);
  const ep21Pres = deriveRatingsPresentation({
    observations: projectObservations(compiledTimeline, ep21Seq).broadcast,
    leaderboard: atEp21.leaderboard,
    party: atEp21.party,
    isLive: false,
    sequence: ep21Seq,
  });
  const ep21Carl = ep21Pres.leaderboard.entries.find((e) => e.crawlerId === "crawler-carl");
  const ep21Katia = ep21Pres.leaderboard.entries.find((e) => e.crawlerId === "crawler-katia");
  const ep21Popov = ep21Pres.leaderboard.entries.find((e) => e.rank === 9);
  assert.equal(ep21Carl?.rank, 3);
  assert.equal(ep21Carl?.levelLabel, "Lvl 34");
  assert.equal(ep21Carl?.bountyLabel, "400,000 g");
  assert.equal(ep21Katia?.rank, 8);
  assert.equal(ep21Katia?.isPartyMember, true);
  assert.equal(ep21Popov?.rankLabel, "#9 (T)");

  // 5. On Floor 6 Ch. 21, Katia has dropped off Top-10, Donut is an active party member, and Prepotente is not yet in the party
  const afterKatiaLeftSeq = seqOf("evt-f6-katia-party-left");
  const afterKatiaLeft = projectState(compiledTimeline, afterKatiaLeftSeq);
  const postLeavePres = deriveRatingsPresentation({
    observations: projectObservations(compiledTimeline, afterKatiaLeftSeq).broadcast,
    leaderboard: afterKatiaLeft.leaderboard,
    party: afterKatiaLeft.party,
    isLive: false,
    sequence: afterKatiaLeftSeq,
  });
  const postLeavePrepotente = postLeavePres.leaderboard.entries.find((e) => e.crawlerId === "crawler-prepotente");
  const postLeaveDonut = postLeavePres.leaderboard.entries.find((e) => e.crawlerId === "crawler-donut");
  assert.equal(postLeavePrepotente?.isPartyMember, false);
  assert.equal(postLeaveDonut?.isPartyMember, true);

  // 6. After Prepotente joins in Floor 6 Ch. 77, Prepotente is highlighted as an active party member
  const afterPrepotenteJoinSeq = seqOf("evt-f6-prepotente-party-joined");
  const afterPrepotenteJoin = projectState(compiledTimeline, afterPrepotenteJoinSeq);
  const postJoinPres = deriveRatingsPresentation({
    observations: projectObservations(compiledTimeline, afterPrepotenteJoinSeq).broadcast,
    leaderboard: afterPrepotenteJoin.leaderboard,
    party: afterPrepotenteJoin.party,
    isLive: false,
    sequence: afterPrepotenteJoinSeq,
  });
  const postJoinPrepotente = postJoinPres.leaderboard.entries.find((e) => e.crawlerId === "crawler-prepotente");
  assert.equal(postJoinPrepotente?.isPartyMember, true);
});

test("#364: Episode 18 partial update supersedes stale Ep. 16 #9/#10 rows without fabricating unstated ranks", () => {
  const ep18Seq = seqOf("evt-f4-leaderboard-ep18");
  const atEp18 = projectState(compiledTimeline, ep18Seq);
  const pres = deriveRatingsPresentation({
    observations: projectObservations(compiledTimeline, ep18Seq).broadcast,
    leaderboard: atEp18.leaderboard,
    party: atEp18.party,
    isLive: false,
    sequence: ep18Seq,
  });

  assert.equal(pres.leaderboard?.status, "official");
  assert.equal(pres.leaderboard?.entries.length, 7);
  assert.equal(pres.leaderboard?.entries.some((e) => e.crawlerName === "Li Jun"), false);
  const elle = pres.leaderboard.entries.find((e) => e.crawlerName === "Elle McGibbons");
  assert.equal(elle?.rank, 8);
  assert.match(pres.leaderboard.note ?? "", /Quan Ch/);
});

test("#364: validateCrawlerTimeline rejects LeaderboardPublished events missing entries", async () => {
  const { validateCrawlerTimeline } = await import("../../app/domain/validation.ts");

  const missingEntriesDoc = structuredClone(compiledTimeline);
  const lbEvent = missingEntriesDoc.events.find((e) => e.id === "evt-f3-leaderboard-draft");
  assert.ok(lbEvent, "evt-f3-leaderboard-draft exists");
  delete lbEvent.entries;

  const missingRes = validateCrawlerTimeline(missingEntriesDoc);
  assert.equal(missingRes.valid, false);

  const emptyEntriesDoc = structuredClone(compiledTimeline);
  const lbEvent2 = emptyEntriesDoc.events.find((e) => e.id === "evt-f3-leaderboard-draft");
  lbEvent2.entries = [];

  const emptyRes = validateCrawlerTimeline(emptyEntriesDoc);
  assert.equal(emptyRes.valid, false);
});

