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

const allUnlockedCapabilities = {
  crawler: true,
  inventory: true,
  skills: true,
  magic: true,
  quests: true,
  ratings: true,
  party: true,
  pet: true,
  messages: true,
  notifications: true,
};

const earlyCapabilities = {
  crawler: true,
  inventory: true,
  skills: true,
  magic: false,
  quests: false,
  ratings: false,
  party: false,
  pet: false,
  messages: false,
  notifications: false,
};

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

test("resolveTabFromSearch resolves unlocked tabs and flags invalid, default, or locked tabs for URL cleanup", () => {
  assert.deepEqual(resolveTabFromSearch("", allUnlockedCapabilities), {
    view: DEFAULT_ROOT_VIEW,
    shouldReplaceUrl: false,
  });

  assert.deepEqual(resolveTabFromSearch("?hud=tactical", allUnlockedCapabilities), {
    view: DEFAULT_ROOT_VIEW,
    shouldReplaceUrl: false,
  });

  assert.deepEqual(resolveTabFromSearch("?tab=skills", allUnlockedCapabilities), {
    view: "skills",
    shouldReplaceUrl: false,
  });

  assert.deepEqual(resolveTabFromSearch("?tab=magic", allUnlockedCapabilities), {
    view: "magic",
    shouldReplaceUrl: false,
  });

  // Default tab explicitly present in URL should be stripped to keep root URL clean
  assert.deepEqual(resolveTabFromSearch("?tab=crawler", allUnlockedCapabilities), {
    view: "crawler",
    shouldReplaceUrl: true,
  });

  // Invalid tab falls back to crawler and replaces URL
  assert.deepEqual(resolveTabFromSearch("?tab=nonexistent", allUnlockedCapabilities), {
    view: "crawler",
    shouldReplaceUrl: true,
  });

  assert.deepEqual(resolveTabFromSearch("?tab=", allUnlockedCapabilities), {
    view: "crawler",
    shouldReplaceUrl: true,
  });

  // Locked canon-gated tab falls back to crawler and replaces URL
  assert.deepEqual(resolveTabFromSearch("?tab=magic", earlyCapabilities), {
    view: "crawler",
    shouldReplaceUrl: true,
  });
  assert.deepEqual(resolveTabFromSearch("?tab=party", earlyCapabilities), {
    view: "crawler",
    shouldReplaceUrl: true,
  });

  // Duplicate tab params resolve first valid unlocked tab and normalize URL
  assert.deepEqual(resolveTabFromSearch("?tab=skills&tab=magic", allUnlockedCapabilities), {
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
