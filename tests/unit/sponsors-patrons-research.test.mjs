import assert from "node:assert/strict";
import test from "node:test";

import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { loadModelingDecisionDocument, loadResearchClaimDocument } from "../../app/domain/research-loader.ts";
import { validateSemanticModelingDecisions, validateTraceCompleteness } from "../../app/domain/research-validator.ts";
import { projectObservations } from "../../app/domain/observations.ts";
import { deriveRatingsPresentation } from "../../src/features/ratings/public.ts";

test("#321 / #125: Floors 1-7 Sponsors & Patrons research ledgers validate against crawler-research/v1 schema", () => {
  let totalClaims = 0;
  for (const floor of [1, 2, 3, 4, 5, 6, 7]) {
    const doc = loadResearchClaimDocument(
      `data/raw/research/floor-${floor}/sponsors-patrons-research.yaml`,
    );
    assert.equal(doc.floor, floor);
    assert.ok(doc.claims.length > 0, `Floor ${floor} sponsors/patrons ledger must contain claims`);
    totalClaims += doc.claims.length;
  }
  assert.equal(totalClaims, 38, "Expected 38 total validated claims across Floors 1-7");
});

test("#321 / #125: Floors 1-3 Sponsors & Patrons modeling decisions pass semantic validation and trace completeness", () => {
  for (const floor of [1, 2, 3]) {
    const research = loadResearchClaimDocument(
      `data/raw/research/floor-${floor}/sponsors-patrons-research.yaml`,
    );
    const modeling = loadModelingDecisionDocument(
      `data/raw/research/floor-${floor}/sponsors-patrons-modeling-decisions.yaml`,
    );
    const semanticResult = validateSemanticModelingDecisions(research, modeling);
    assert.equal(semanticResult.valid, true, `Floor ${floor} semantic modeling errors: ${semanticResult.errors.join("; ")}`);

    const traceResult = validateTraceCompleteness(research, modeling);
    assert.equal(traceResult.valid, true, `Floor ${floor} trace completeness errors: ${traceResult.errors.join("; ")}`);
  }
});

test("#321: Ratings surfaces sourced Favorites and keeps Patrons honestly absent on Floors 1-3", () => {
  const latestSeq = compiledTimeline.events.at(-1).sequence;
  const observations = projectObservations(compiledTimeline, latestSeq);
  const presentation = deriveRatingsPresentation({
    observations: observations.broadcast,
    isLive: true,
    sequence: latestSeq,
  });

  const allMetrics = presentation.groups.flatMap((g) => g.metrics);
  const favorites = allMetrics.find((m) => m.key === "favorites");
  const patrons = allMetrics.find((m) => m.key === "patrons");

  assert.ok(favorites, "Favorites metric must be present in Ratings");
  assert.ok(favorites.observation, "Favorites must have a sourced observation on Floor 3");
  assert.notEqual(favorites.formattedValue, "—");
  assert.ok(patrons, "Patrons metric must be present in Ratings");
  assert.equal(patrons.observation, undefined, "Patrons must remain absent on Floors 1-3 (no separate audience-patron count exists)");
  assert.equal(patrons.formattedValue, "—");
});

test("Floor 3 Gold Fan Box is awarded at Ch. 13 and remains in inventory during the locked interval prior to Ch. 17 unlock", () => {
  const carlAward = compiledTimeline.events.find((e) => e.id === "evt-f3-fan-box-carl-awarded");
  const donutAward = compiledTimeline.events.find((e) => e.id === "evt-f3-fan-box-donut-awarded");
  const carlUnlock = compiledTimeline.events.find((e) => e.id === "evt-f3-fan-box-carl-unlocked");
  assert.ok(carlAward && donutAward && carlUnlock);
  assert.equal(carlAward.position.chapter, 13);
  assert.equal(donutAward.position.chapter, 13);
  assert.equal(carlUnlock.position.chapter, 17);
  assert.ok(carlAward.sequence < carlUnlock.sequence, "Fan Box award must precede Ch. 17 unlock");
});
