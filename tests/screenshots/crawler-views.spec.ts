import { expect, test, type Page } from "@playwright/test";
import { MOBILE_VIEWPORT, SCREENSHOTS, stagedScreenshotPath } from "./canonical-screenshots.ts";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { enterReplayByScrubbing, openReplayContext } from "../helpers/replay";

async function preparePage(page: Page) {
  await page.goto("/crawler-command-interface/");
  await expect(page.getByRole("navigation", { name: "Main Navigation" })).toBeVisible();
  await page.addStyleTag({ content: `*, *::before, *::after { animation: none !important; caret-color: transparent !important; transition: none !important; }` });
  await page.evaluate(async () => { await document.fonts.ready; window.scrollTo(0, 0); });
}

async function selectTopLevelTab(page: Page, name: "CRAWLER" | "INVENTORY" | "COOKBOOK" | "SKILLS" | "MAGIC" | "QUESTS" | "MAP" | "RATINGS" | "PARTY" | "PET" | "MESSAGES" | "NOTIFICATIONS") {
  const navigation = page.getByRole("navigation", { name: "Main Navigation" });
  const tab = navigation.getByRole("button", { name: new RegExp(`^${name}\\b`) });
  await tab.click();
  await expect(tab).toHaveAttribute("aria-pressed", "true");
}

async function selectCrawlerSubTab(page: Page, name: "STATS" | "HEALTH / CONDITIONS") {
  await selectTopLevelTab(page, "CRAWLER");
  const tab = page.getByRole("button", { name, exact: true });
  await tab.click();
  await expect(tab).toBeVisible();
}

async function capture(page: Page, key: keyof typeof SCREENSHOTS) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: stagedScreenshotPath(key), fullPage: false, animations: "disabled" });
}

test.beforeEach(async ({ page }) => { await preparePage(page); });

test("export early replay before conditional canon capabilities", async ({ page }) => {
  await enterReplayByScrubbing(page);
  await page.getByRole("slider", { name: "Selected timeline sequence" }).fill("1");
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");
  await expect(page.getByRole("button", { name: "PARTY", exact: true })).toHaveCount(0);
  await capture(page, "earlyReplay");
});

test("export replay at the sourced Pet bond boundary", async ({ page }) => {
  await enterReplayByScrubbing(page);
  const bond = compiledTimeline.events.find(event => event.type === "PetBonded");
  if (!bond) throw new Error("Missing canonical Pet bond");
  await page.getByRole("slider", { name: "Selected timeline sequence" }).fill(String(bond.sequence));
  await selectTopLevelTab(page, "PET");
  await expect(page.getByRole("heading", { name: "PETS", exact: true })).toBeVisible();
  await capture(page, "petBoundary");
});

test("export top-level Crawler tab", async ({ page }) => { await selectCrawlerSubTab(page, "STATS"); await expect(page.getByText("PLAYER ATTRIBUTES", { exact: true })).toBeVisible(); await capture(page, "crawler"); });
test("export top-level Inventory tab", async ({ page }) => { await selectTopLevelTab(page, "INVENTORY"); await expect(page.getByRole("heading", { name: "INVENTORY", exact: true })).toBeVisible(); await expect(page.getByRole("button", { name: /^ALL ITEMS\b/ })).toHaveClass(/on/); await expect(page.getByRole("textbox", { name: "Search items" })).toBeVisible(); await capture(page, "inventory"); });
test("export Inventory Equipment paper-doll and loadouts", async ({ page }) => { await selectTopLevelTab(page, "INVENTORY"); await page.getByRole("button", { name: /^EQUIPMENT\b/ }).click(); await expect(page.getByText(/ADAPTIVE LOADOUT/)).toBeVisible(); await expect(page.getByRole("group", { name: "Carl equipment paper doll" })).toBeVisible(); await capture(page, "equipment"); });
test("export Inventory Awards and Boxes at the sourced award sequence", async ({ page }) => { await enterReplayByScrubbing(page); await page.getByRole("slider", { name: "Selected timeline sequence" }).fill("13"); await selectTopLevelTab(page, "INVENTORY"); await page.getByRole("button", { name: /^AWARDS \/ BOXES\b/ }).click(); await expect(page.getByText("AWARD LEDGER", { exact: true })).toBeVisible(); await expect(page.getByLabel("Silver Adventurer Box award", { exact: true })).toBeVisible(); await expect(page.getByLabel("Bronze Weapon Box award", { exact: true })).toBeVisible(); await capture(page, "awards"); });
test("export top-level Skills tab", async ({ page }) => { await selectTopLevelTab(page, "SKILLS"); await expect(page.getByRole("heading", { name: "SKILLS", exact: true })).toBeVisible(); await expect(page.getByText("SKILL LIBRARY", { exact: true })).toBeVisible(); await capture(page, "skills"); });
test("export top-level Magic tab", async ({ page }) => { await selectTopLevelTab(page, "MAGIC"); await expect(page.getByRole("heading", { name: "MAGIC", exact: true })).toBeVisible(); await expect(page.getByText("SPELL LIBRARY", { exact: true })).toBeVisible(); await expect(page.getByText("SPELL INSPECTOR", { exact: true })).toBeVisible(); await capture(page, "magic"); });

test("renders Quests from an isolated noncanonical fixture without publishing a canonical screenshot", async ({ page }) => {
  await page.evaluate(() => {
    const documentWithQuests = { schemaVersion: "crawler-timeline/v1", timeline: { id: "tl-quests-test", title: "Quests component scenario", story: { id: "st-quests-test", title: "Test story" } }, sources: [{ id: "src-test-quests", kind: "official-text", trust: "primary", title: "Test-only source", url: "https://example.com/test-quests" }], initialState: { crawler: { name: "TEST CRAWLER", level: 1, race: "UNKNOWN", class: "UNKNOWN", xp: 0, maxXp: 1, attributes: {}, condition: {} }, quests: [{ questId: "q-test", title: "Test Quest", urgency: "URGENT", goals: ["Exercise quest presentation"], rewards: "Test-only reward", status: "active" }] }, events: [{ id: "evt-test-floor", sequence: 1, type: "NarrativeEvent", kind: "floor-entered", position: { floor: 1 }, summary: "Test floor", evidence: [{ sourceId: "src-test-quests" }] }] };
    localStorage.setItem("crawler_timeline_doc_v2", JSON.stringify(documentWithQuests));
  });
  await page.reload();
  await expect(page.getByRole("slider", { name: "Selected timeline sequence" })).toBeVisible();
  await selectTopLevelTab(page, "QUESTS");
  await expect(page.getByRole("heading", { name: "QUESTS", exact: true })).toBeVisible();
  await expect(page.getByText("Test Quest", { exact: true })).toBeVisible();
});

test("Possessions replay boundary and mutation gating: disables actions when scrubbing replay", async ({ page }) => {
  await enterReplayByScrubbing(page);
  await page.getByRole("slider", { name: "Selected timeline sequence" }).fill("5");
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");

  await selectTopLevelTab(page, "INVENTORY");
  await expect(page.getByRole("heading", { name: "INVENTORY", exact: true })).toBeVisible();

  await page.getByRole("button", { name: /^EQUIPMENT\b/ }).click();
  await expect(page.getByText(/ADAPTIVE LOADOUT/)).toBeVisible();

  const unequipBtn = page.getByRole("button", { name: /UNEQUIP/i }).first();
  if (await unequipBtn.count() > 0) {
    await expect(unequipBtn).toBeDisabled();
  }
});

test("root navigation follows the real Party capability boundary during replay", async ({ page }) => {
  const navigation = page.getByRole("navigation", { name: "Main Navigation" });
  const partyTab = navigation.getByRole("button", { name: "PARTY", exact: true });
  await enterReplayByScrubbing(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await slider.fill("2");
  await expect(partyTab).toHaveCount(0);
  await slider.fill("3");
  await expect(partyTab).toBeVisible();
  await selectTopLevelTab(page, "PARTY");
  await slider.fill("2");
  await expect(partyTab).toHaveAttribute("aria-pressed", "true");
  await expect(partyTab).toHaveAttribute("data-locked", "true");
  await expect(page.getByTestId("locked-tab-placeholder")).toBeVisible();
  await slider.fill("3");
  await expect(page.getByTestId("locked-tab-placeholder")).toHaveCount(0);
  await expect(partyTab).toHaveAttribute("aria-pressed", "true");
  await expect(partyTab).not.toHaveAttribute("data-locked", "true");
});

test("export Crawler Stats", async ({ page }) => { await selectCrawlerSubTab(page, "STATS"); await expect(page.getByText("AVAILABLE STAT POINTS", { exact: true })).toBeVisible(); await capture(page, "crawlerStats"); });
test("export Crawler Health and Conditions", async ({ page }) => { await selectCrawlerSubTab(page, "HEALTH / CONDITIONS"); await expect(page.getByText("VITALS", { exact: true })).toBeVisible(); await capture(page, "crawlerHealth"); });
test("export Map showcasing latest available Floor 7 The Great Race", async ({ page }) => {
  await selectTopLevelTab(page, "MAP");
  const mapView = page.getByTestId("map-view");
  await expect(mapView).toBeVisible();
  await expect(mapView.getByRole("heading", { level: 1 })).toContainText("Floor 7 · The Great Race");
  await expect(mapView.getByTestId("map-location-inspector")).toContainText("Central Column");
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-testid="map-stage"] img') as HTMLImageElement | null;
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });
  await capture(page, "map");
});
test("export Cookbook Archive with threaded marginalia", async ({ page }) => {
  await selectTopLevelTab(page, "COOKBOOK");
  const cookbookView = page.getByTestId("cookbook-view");
  await expect(cookbookView).toBeVisible();
  await expect(cookbookView.getByRole("heading", { level: 1, name: "COOKBOOK" })).toBeVisible();
  await expect(page.getByTestId("cookbook-archive")).toContainText("Rosetta Thagra");
  await capture(page, "cookbook");
});
test("export Ratings", async ({ page }) => { await selectTopLevelTab(page, "RATINGS"); await expect(page.getByRole("heading", { name: "RATINGS", exact: true })).toBeVisible(); await capture(page, "ratings"); });
test("export Party after the sourced formation sequence", async ({ page }) => { await selectTopLevelTab(page, "PARTY"); await expect(page.getByRole("heading", { name: "PARTY", exact: true })).toBeVisible(); await expect(page.getByLabel("The Royal Court of Princess Donut roster", { exact: true })).toContainText("Princess Donut"); await capture(page, "party"); });
test("export Pet after the sourced bond sequence", async ({ page }) => { await selectTopLevelTab(page, "PET"); await expect(page.getByRole("heading", { name: "PETS", exact: true })).toBeVisible(); await expect(page.getByLabel("Pet Mongo", { exact: true })).toBeVisible(); await capture(page, "pet"); });
test("export Messages", async ({ page }) => { await selectTopLevelTab(page, "MESSAGES"); await expect(page.getByRole("heading", { name: "MESSAGES", exact: true })).toBeVisible(); await expect(page.getByRole("heading", { name: "CHANNELS", exact: true })).toBeVisible(); await expect(page.getByTestId("messages-transcript")).toBeVisible(); await capture(page, "messages"); });
test("export Messages on mobile viewport", async ({ page }) => {
  await page.setViewportSize(MOBILE_VIEWPORT);
  await selectTopLevelTab(page, "MESSAGES");
  const messagesView = page.getByTestId("messages-view");
  await expect(messagesView).toBeVisible();
  await expect(messagesView.getByLabel("CHANNEL", { exact: true })).toBeVisible();
  await expect(page.getByTestId("messages-transcript")).toContainText("Mordecai (Manager)");
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasOverflow).toBe(false);
  await capture(page, "messagesMobile");
});
test("export Notifications", async ({ page }) => { await selectTopLevelTab(page, "NOTIFICATIONS"); await expect(page.getByRole("heading", { name: "NOTIFICATIONS", exact: true })).toBeVisible(); await capture(page, "notifications"); });
test("export Floor Rules modal view", async ({ page }) => { await enterReplayByScrubbing(page); await openReplayContext(page); await page.getByRole("button", { name: "📜 FLOOR RULES", exact: true }).click(); await expect(page.getByRole("heading", { name: "FLOOR RULES", exact: true })).toBeVisible(); await capture(page, "floorRules"); });
test("export Timeline History modal view", async ({ page }) => { await enterReplayByScrubbing(page); await openReplayContext(page); await page.getByRole("button", { name: "📜 HISTORY", exact: true }).click(); await expect(page.getByRole("heading", { name: "EVENT & NARRATIVE LOG", exact: true })).toBeVisible(); await capture(page, "timelineHistory"); });
test("export System Tools modal view", async ({ page }) => { await page.getByRole("button", { name: "Open data tools" }).click(); await expect(page.getByRole("heading", { name: "IMPORT / EXPORT CRAWLER TIMELINE", exact: true })).toBeVisible(); await capture(page, "systemTools"); });

test("mutation gating: live mode behavior when points remain vs empty", async ({ page }) => {
  await selectCrawlerSubTab(page, "STATS");

  const allocateBtn = page.getByRole("button", { name: "Allocate attribute point to Strength" });

  if (await allocateBtn.isEnabled()) {
    while (await allocateBtn.isEnabled()) {
      await allocateBtn.click();
    }
  }
  await expect(allocateBtn).toBeDisabled();
});

test("mutation gating: historical replay disables stat allocation regardless of live points", async ({ page }) => {
  await enterReplayByScrubbing(page);
  await page.getByRole("slider", { name: "Selected timeline sequence" }).fill("15");
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");

  await selectCrawlerSubTab(page, "STATS");
  const allocateBtn = page.getByRole("button", { name: "Allocate attribute point to Strength" });
  await expect(allocateBtn).toBeDisabled();

  const originalValue = await page.getByRole("button", { name: /^Strength\b/ }).locator("b").textContent();
  try { await allocateBtn.click({ timeout: 1000 }); } catch {}
  await expect(page.getByRole("button", { name: /^Strength\b/ }).locator("b")).toHaveText(originalValue!);
});

test("mutation gating: early replay disables stat allocation", async ({ page }) => {
  await enterReplayByScrubbing(page);
  await page.getByRole("slider", { name: "Selected timeline sequence" }).fill("2");
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");

  await selectCrawlerSubTab(page, "STATS");
  const allocateBtn = page.getByRole("button", { name: "Allocate attribute point to Strength" });
  await expect(allocateBtn).toBeDisabled();
});
