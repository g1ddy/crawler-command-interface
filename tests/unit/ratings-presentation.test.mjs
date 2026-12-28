import assert from "node:assert/strict";
import test from "node:test";
import { deriveRatingsPresentation, projectRatingsMetrics } from "../../src/features/ratings/public.ts";

test("deriveRatingsPresentation handles empty or unobserved broadcast telemetry gracefully", () => {
  const result = deriveRatingsPresentation({ observations: {}, isLive: true });

  assert.equal(result.hasMetrics, false);
  assert.equal(result.groups.length, 0);
  assert.equal(result.audienceBadgeLabel, "LIVE AUDIENCE");
  assert.equal(result.totalViewersFormatted, undefined);
});

test("deriveRatingsPresentation keeps audience badge concise without duplicating viewer count", () => {
  const obs = {
    viewers: { sequence: 5, key: "viewers", value: 1250, status: "stated", basis: "exact-observation", evidence: [], referenceObservationIds: [] },
  };

  const result = deriveRatingsPresentation({ observations: obs, isLive: true });
  assert.equal(result.audienceBadgeLabel, "LIVE AUDIENCE");
  assert.equal(result.totalViewersFormatted, "1,250");
});

test("deriveRatingsPresentation evaluates status to assign correct current, estimated, or last-known evidence", () => {
  const obs = {
    viewers: { sequence: 10, key: "viewers", value: 5000, status: "stated", basis: "exact-observation", evidence: [], referenceObservationIds: [] },
    favorites: { sequence: 8, key: "favorites", value: 45, status: "estimated", basis: "exact-observation", evidence: [], referenceObservationIds: [] },
  };

  const result = deriveRatingsPresentation({ observations: obs, isLive: true, sequence: 11 });

  assert.equal(result.hasMetrics, true);

  const audienceGroup = result.groups.find((g) => g.group === "audience");
  assert.ok(audienceGroup);

  const viewersMetric = audienceGroup.metrics.find((m) => m.key === "viewers");
  assert.ok(viewersMetric);
  assert.equal(viewersMetric.evidence.state, "last-known", "Stated observations from past map to last-known");

  const favoritesMetric = result.groups.flatMap(g => g.metrics).find(m => m.key === "favorites");
  assert.ok(favoritesMetric);
  assert.equal(favoritesMetric.evidence.state, "estimated", "Estimated observations map to estimated");
});

test("projectRatingsMetrics maintains backwards compatibility with raw metric projections", () => {
  const obs = {
    viewers: { sequence: 5, key: "viewers", value: 100, status: "stated", basis: "exact-observation", evidence: [], referenceObservationIds: [] },
  };
  const metrics = projectRatingsMetrics(obs);
  assert.equal(metrics.length, 1);
  assert.equal(metrics[0].label, "Views");
  assert.equal(metrics[0].value, 100);
});

test("deriveRatingsPresentation surfaces Favorites and Patrons with em-dash unknown state when unestablished and sourced values when present", () => {
  const withoutPatrons = deriveRatingsPresentation({
    observations: {
      viewers: { sequence: 10, key: "viewers", value: 69000000000, status: "stated", basis: "exact-observation", evidence: [], referenceObservationIds: [] },
      favorites: { sequence: 10, key: "favorites", value: 149000000, status: "stated", basis: "exact-observation", evidence: [], referenceObservationIds: [] },
    },
    isLive: true,
    sequence: 10,
  });

  const favorites = withoutPatrons.groups.find((g) => g.group === "engagement")?.metrics.find((m) => m.key === "favorites");
  assert.ok(favorites);
  assert.equal(favorites.value, 149000000);
  assert.equal(favorites.evidence.state, "current");

  const patrons = withoutPatrons.groups.find((g) => g.group === "patronage")?.metrics.find((m) => m.key === "patrons");
  assert.ok(patrons);
  assert.equal(patrons.value, "—");
  assert.equal(patrons.observation, undefined);
  assert.equal(patrons.evidence.state, "unknown");

  const withPatrons = deriveRatingsPresentation({
    observations: {
      viewers: { sequence: 20, key: "viewers", value: 1000, status: "stated", basis: "exact-observation", evidence: [], referenceObservationIds: [] },
      patrons: { sequence: 20, key: "patrons", value: 2, status: "stated", basis: "exact-observation", evidence: [], referenceObservationIds: [] },
    },
    isLive: true,
    sequence: 20,
  });
  const knownPatrons = withPatrons.groups.find((g) => g.group === "patronage")?.metrics.find((m) => m.key === "patrons");
  assert.ok(knownPatrons);
  assert.equal(knownPatrons.value, 2);
  assert.equal(knownPatrons.evidence.state, "current");
});

test("compiled timeline projects Floor 1-3 broadcast metrics and floor population without future leakage", async () => {
  const { compiledTimeline } = await import("../../app/domain/fixtures/compiled-timeline.ts");
  const { projectObservations } = await import("../../app/domain/projection.ts");

  const f1Entry = compiledTimeline.events.find((e) => e.id === "evt-f1-entered");
  const f2Early = compiledTimeline.events.find((e) => e.id === "evt-f2-broadcast-snapshot-early");
  const f3Odette = compiledTimeline.events.find((e) => e.id === "evt-f3-odette-epilogue");
  assert.ok(f1Entry && f2Early && f3Odette);

  // Floor 1 has no Ratings metrics yet
  const obsF1 = projectObservations(compiledTimeline, f1Entry.sequence);
  assert.equal(obsF1.broadcast.viewers, undefined);
  assert.equal(obsF1.broadcast.favorites, undefined);

  // Early Floor 2 establishes 69B views / 635M followers / 149M favorites
  const obsF2Early = projectObservations(compiledTimeline, f2Early.sequence);
  assert.equal(obsF2Early.broadcast.viewers?.value, 69000000000);
  assert.equal(obsF2Early.broadcast.followers?.value, 635000000);
  assert.equal(obsF2Early.broadcast.favorites?.value, 149000000);
  assert.equal(obsF2Early.broadcast.patrons, undefined);

  // Floor 3 epilogue reflects 1.9Q views, 13.1T favorites, #6 draft leaderboard rank, 389,441 survivors
  const obsF3 = projectObservations(compiledTimeline, f3Odette.sequence);
  assert.equal(obsF3.broadcast.viewers?.value, 1900000000000000);
  assert.equal(obsF3.broadcast.favorites?.value, 13100000000000);
  assert.equal(obsF3.broadcast.leaderboardRank?.value, 6);
  assert.equal(obsF3.floor.remainingCrawlers?.value, 389441);
  assert.equal(obsF3.broadcast.patrons, undefined);
});
