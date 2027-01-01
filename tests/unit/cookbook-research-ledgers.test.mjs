import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { loadResearchClaimDocument } from "../../app/domain/research-loader.ts";
import { compiledCookbookCatalog } from "../../src/features/cookbook/public.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../..");
const COOKBOOK_FLOORS = [4, 5, 6, 8, 9];

test("all five Floors 4–9 anarchists-cookbook-research.yaml ledgers validate cleanly against research-claim.schema.json", () => {
  let totalClaims = 0;

  for (const floor of COOKBOOK_FLOORS) {
    const ledgerPath = path.join(
      REPO_ROOT,
      `data/raw/research/floor-${floor}/anarchists-cookbook-research.yaml`,
    );
    const doc = loadResearchClaimDocument(ledgerPath);
    assert.equal(doc.floor, floor);
    assert.ok(doc.sources.length > 0, `Floor ${floor} should have sources`);
    assert.ok(doc.claims.length > 0, `Floor ${floor} should have claims`);

    const claimIds = new Set(doc.claims.map((c) => c.id));
    for (const claim of doc.claims) {
      for (const dep of claim.dependencies ?? []) {
        assert.ok(
          claimIds.has(dep),
          `Floor ${floor} claim ${claim.id} dependency ${dep} must be intra-floor`,
        );
      }
    }
    totalClaims += doc.claims.length;
  }

  assert.equal(totalClaims, 107);
  assert.equal(compiledCookbookCatalog.records.length, 107);
  assert.deepEqual(compiledCookbookCatalog.floorsIncluded, [4, 5, 6, 8, 9]);
});
