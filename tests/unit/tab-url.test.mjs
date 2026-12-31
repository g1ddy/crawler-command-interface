import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_ROOT_VIEW,
  ROOT_VIEW_ORDER,
  buildTabUrl,
  isRootView,
  parseTabFromSearch,
  resolveTabFromSearch,
} from "../../src/shell/navigation/public.ts";

test("isRootView accepts all canonical tab IDs and rejects invalid values", () => {
  for (const view of ROOT_VIEW_ORDER) {
    assert.strictEqual(isRootView(view), true);
  }
  assert.strictEqual(isRootView(""), false);
  assert.strictEqual(isRootView("nonexistent"), false);
  assert.strictEqual(isRootView("SKILLS"), false);
  assert.strictEqual(isRootView("crawler "), false);
});

test("parseTabFromSearch parses valid tab query params and ignores invalid or missing ones", () => {
  assert.strictEqual(parseTabFromSearch(""), null);
  assert.strictEqual(parseTabFromSearch("?hud=tactical"), null);
  assert.strictEqual(parseTabFromSearch("?tab="), null);
  assert.strictEqual(parseTabFromSearch("?tab=nonexistent"), null);
  assert.strictEqual(parseTabFromSearch("?tab=skills"), "skills");
  assert.strictEqual(parseTabFromSearch("?hud=tactical&tab=magic"), "magic");
  assert.strictEqual(parseTabFromSearch("?tab=crawler"), "crawler");
});

test("resolveTabFromSearch resolves valid tabs (including canon-gated tabs) and flags invalid or explicit default tabs for URL cleanup", () => {
  assert.deepEqual(resolveTabFromSearch(""), {
    view: DEFAULT_ROOT_VIEW,
    shouldReplaceUrl: false,
  });

  assert.deepEqual(resolveTabFromSearch("?hud=tactical"), {
    view: DEFAULT_ROOT_VIEW,
    shouldReplaceUrl: false,
  });

  assert.deepEqual(resolveTabFromSearch("?tab=skills"), {
    view: "skills",
    shouldReplaceUrl: false,
  });

  assert.deepEqual(resolveTabFromSearch("?tab=magic"), {
    view: "magic",
    shouldReplaceUrl: false,
  });

  assert.deepEqual(resolveTabFromSearch("?tab=party"), {
    view: "party",
    shouldReplaceUrl: false,
  });

  // Default tab explicitly present in URL should be stripped to keep root URL clean
  assert.deepEqual(resolveTabFromSearch("?tab=crawler"), {
    view: "crawler",
    shouldReplaceUrl: true,
  });

  // Invalid tab falls back to crawler and replaces URL
  assert.deepEqual(resolveTabFromSearch("?tab=nonexistent"), {
    view: "crawler",
    shouldReplaceUrl: true,
  });

  assert.deepEqual(resolveTabFromSearch("?tab="), {
    view: "crawler",
    shouldReplaceUrl: true,
  });

  // Duplicate tab params resolve first valid tab and normalize URL
  assert.deepEqual(resolveTabFromSearch("?tab=skills&tab=magic"), {
    view: "skills",
    shouldReplaceUrl: true,
  });
});

test("buildTabUrl serializes tab params, omits default crawler, and preserves pathname, hash, and other query params", () => {
  assert.strictEqual(
    buildTabUrl({ pathname: "/", search: "", hash: "" }, "skills"),
    "/?tab=skills",
  );

  assert.strictEqual(
    buildTabUrl({ pathname: "/crawler-command-interface/", search: "", hash: "" }, "magic"),
    "/crawler-command-interface/?tab=magic",
  );

  // Default crawler tab omits ?tab=
  assert.strictEqual(
    buildTabUrl({ pathname: "/crawler-command-interface/", search: "?tab=skills", hash: "" }, "crawler"),
    "/crawler-command-interface/",
  );

  assert.strictEqual(
    buildTabUrl({ pathname: "/", search: "?tab=magic", hash: "#details" }, "crawler"),
    "/#details",
  );

  // Preserves existing query params like ?hud= and hash
  assert.strictEqual(
    buildTabUrl({ pathname: "/crawler-command-interface/", search: "?hud=tactical", hash: "#top" }, "skills"),
    "/crawler-command-interface/?hud=tactical&tab=skills#top",
  );

  assert.strictEqual(
    buildTabUrl(
      { pathname: "/crawler-command-interface/", search: "?hud=tactical&tab=skills", hash: "#top" },
      "ratings",
    ),
    "/crawler-command-interface/?hud=tactical&tab=ratings#top",
  );

  assert.strictEqual(
    buildTabUrl(
      { pathname: "/crawler-command-interface/", search: "?hud=tactical&tab=skills", hash: "#top" },
      "crawler",
    ),
    "/crawler-command-interface/?hud=tactical#top",
  );

  // Strips invalid ?tab= while preserving other query params
  assert.strictEqual(
    buildTabUrl(
      { pathname: "/crawler-command-interface/", search: "?hud=tactical&tab=nonexistent", hash: "" },
      "crawler",
    ),
    "/crawler-command-interface/?hud=tactical",
  );

  // Leaves unrelated query string encoding untouched when tab does not change
  assert.strictEqual(
    buildTabUrl(
      { pathname: "/crawler-command-interface/", search: "?hud=tactical&note=a%20b", hash: "" },
      "crawler",
    ),
    "/crawler-command-interface/?hud=tactical&note=a%20b",
  );
});

test("findCapabilityUnlockBoundary derives exact unlock sequences for canon-gated tabs", async () => {
  const { compiledTimeline } = await import("../../app/domain/fixtures/compiled-timeline.ts");
  const { findCapabilityUnlockBoundary } = await import("../../src/application/capabilities.ts");

  assert.strictEqual(findCapabilityUnlockBoundary(compiledTimeline, "crawler"), null);
  assert.strictEqual(findCapabilityUnlockBoundary(compiledTimeline, "inventory"), null);
  assert.strictEqual(findCapabilityUnlockBoundary(compiledTimeline, "skills"), null);

  const magicUnlock = findCapabilityUnlockBoundary(compiledTimeline, "magic");
  const firstSpell = compiledTimeline.events.find((e) => e.type === "SpellGranted");
  assert.ok(magicUnlock && firstSpell);
  assert.strictEqual(magicUnlock.sequence, firstSpell.sequence);
  assert.strictEqual(magicUnlock.floor, firstSpell.position?.floor);

  const partyUnlock = findCapabilityUnlockBoundary(compiledTimeline, "party");
  const partyFormed = compiledTimeline.events.find((e) => e.type === "PartyFormed");
  assert.ok(partyUnlock && partyFormed);
  assert.strictEqual(partyUnlock.sequence, partyFormed.sequence);

  const petUnlock = findCapabilityUnlockBoundary(compiledTimeline, "pet");
  const petAcquired = compiledTimeline.events.find((e) => e.type === "PetAcquired");
  assert.ok(petUnlock && petAcquired);
  assert.strictEqual(petUnlock.sequence, petAcquired.sequence);

  const ratingsUnlock = findCapabilityUnlockBoundary(compiledTimeline, "ratings");
  const firstBroadcastObs = [...(compiledTimeline.observations ?? [])]
    .filter((obs) => obs.kind === "broadcast-metrics")
    .sort((a, b) => a.sequence - b.sequence)[0];
  assert.ok(ratingsUnlock && firstBroadcastObs);
  assert.strictEqual(ratingsUnlock.sequence, firstBroadcastObs.sequence);

  // Evidence-only broadcast-metrics observations without numeric values are skipped
  const skippedEmptyRatings = findCapabilityUnlockBoundary(
    {
      events: [
        { id: "e1", sequence: 2, type: "NarrativeEvent", position: { floor: 1, book: 1, chapter: 2 }, summary: "Evidence-only", evidence: [] },
        { id: "e2", sequence: 5, type: "NarrativeEvent", position: { floor: 1, book: 1, chapter: 4 }, summary: "First metric", evidence: [] },
      ],
      observations: [
        { id: "obs-empty", kind: "broadcast-metrics", sequence: 2, evidence: [] },
        { id: "obs-numeric", kind: "broadcast-metrics", sequence: 5, viewers: 1000, evidence: [] },
      ],
    },
    "ratings",
  );
  assert.ok(skippedEmptyRatings);
  assert.strictEqual(skippedEmptyRatings.sequence, 5);
  assert.strictEqual(skippedEmptyRatings.chapter, 4);

  // Timeline with only evidence-only broadcast-metrics returns null
  assert.strictEqual(
    findCapabilityUnlockBoundary(
      {
        events: [],
        observations: [{ id: "obs-empty", kind: "broadcast-metrics", sequence: 2, evidence: [] }],
      },
      "ratings",
    ),
    null,
  );

  // Empty timeline returns null gracefully
  assert.strictEqual(findCapabilityUnlockBoundary({ events: [], observations: [] }, "magic"), null);
});
