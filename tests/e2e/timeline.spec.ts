import { expect, test, type Page } from "@playwright/test";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { openReplayContext, enterReplayByScrubbing } from "../helpers/replay";

async function latestRuntimeSequence(page: Page): Promise<number> {
  const slider = page.getByRole("slider", {
    name: "Selected timeline sequence",
  });
  const max = await slider.getAttribute("max");
  expect(max).not.toBeNull();
  return Number(max);
}

async function selectSequence(page: Page, sequence: number) {
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await slider.focus();
  await slider.fill(String(sequence));
  await slider.dispatchEvent("change");
}

function floorEndSequence(ordinal: number) {
  const floor = (compiledTimeline.floors || []).find((candidate) => candidate.ordinal === ordinal);
  if (!floor) throw new Error(`Missing Floor ${ordinal} in the compiled timeline.`);
  return floor.endSequence;
}

function eventSequence(id: string) {
  const event = compiledTimeline.events.find((candidate) => candidate.id === id);
  if (!event) throw new Error(`Missing event ${id} in the compiled timeline.`);
  return event.sequence;
}

const floor1EndSequence = floorEndSequence(1);
const floor2EndSequence = floorEndSequence(2);
const floor3EndSequence = floorEndSequence(3);
const latestFloorOrdinal = (compiledTimeline.floors || []).at(-1)?.ordinal ?? 7;
const floor2SystemPatchSequence = eventSequence("evt-f2-system-patch");

test.beforeEach(async ({ page }) => {
  await page.goto("/crawler-command-interface/");
});

test("scrubbing backward removes state that was introduced later", async ({ page }) => {
  const latestSequence = await latestRuntimeSequence(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await expect(slider).toHaveValue(String(latestSequence));
  await expect(page.locator("main[data-mode]")).toHaveAttribute("data-mode", "live");

  const hud = page.locator('header[aria-label="Crawler HUD"]');
  // Persistent HUD contains latest floor title and level 27 at latest edge, and no audience telemetry
  await expect(hud).toContainText(`FLOOR ${latestFloorOrdinal}`);
  await expect(hud).toContainText("LVL 27");
  await expect(hud).not.toContainText("212,000,000,000");
  await expect(hud).not.toContainText("AUDIENCE");

  await enterReplayByScrubbing(page);
  await selectSequence(page, 1);

  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");
  await expect(page.locator("main[data-mode]")).toHaveAttribute("data-mode", "replay");
  // At sequence 1, floor context is Floor 1 and level is unestablished (LVL —)
  await expect(hud).toContainText("FLOOR 1");
  await expect(hud).toContainText("LVL —");

  // Level 13 is introduced at evt-f2-level-13; replay immediately before it must retain level 12.
  const level13Sequence = eventSequence("evt-f2-level-13");
  await selectSequence(page, level13Sequence - 1);
  await expect(hud).toContainText("LVL 12");
  await selectSequence(page, level13Sequence);
  await expect(hud).toContainText("LVL 13");

  await page.getByRole("button", { name: "INVENTORY", exact: true }).click();
  await selectSequence(page, 1);
  const inventoryList = page.getByRole("list", { name: "Inventory items" });
  await expect(inventoryList.getByRole("listitem")).toHaveCount(0);
});

test("floor navigation selects derived floor endpoints", async ({ page }) => {
  const runtimeLatestSequence = await latestRuntimeSequence(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });

  await enterReplayByScrubbing(page);
  await openReplayContext(page);
  const floors = page.getByRole("combobox", { name: "Select floor context" });

  await floors.selectOption("1");
  await page.getByRole("button", { name: "Close timeline controls" }).click();
  await expect(slider).toHaveValue(String(floor1EndSequence));

  await openReplayContext(page);
  await page.getByRole("button", { name: /NEXT FLOOR/ }).click();
  await page.getByRole("button", { name: "Close timeline controls" }).click();
  await expect(slider).toHaveValue(String(floor2EndSequence));

  await openReplayContext(page);
  await page.getByRole("button", { name: /NEXT FLOOR/ }).click();
  await page.getByRole("button", { name: "Close timeline controls" }).click();
  await expect(slider).toHaveValue(String(floor3EndSequence));

  await openReplayContext(page);
  await floors.selectOption(String(latestFloorOrdinal));
  await page.getByRole("button", { name: "Close timeline controls" }).click();
  await expect(slider).toHaveValue(String(runtimeLatestSequence));
});

test("timeline evidence surfaces preserve source locators and confidence", async ({ page }) => {
  await enterReplayByScrubbing(page);
  await selectSequence(page, floor2SystemPatchSequence);
  await openReplayContext(page);

  const secondaryCountdown = page.locator("[class*='secondaryCountdown']").filter({ hasText: "TIME TO SAFE ROOM CLOSURE" });
  await expect(secondaryCountdown).toContainText("EVIDENCE: src-dcc-database-floor-2");
  await expect(secondaryCountdown).toContainText("Floor Timeline & Patch Notes");
  await expect(secondaryCountdown).toContainText("CORROBORATED");

  await page.getByRole("button", { name: "📡 TELEMETRY", exact: true }).click();
  const evidenceModal = page.locator(".modal-content").filter({ hasText: "SOURCED HUD OBSERVATIONS" });
  const floorMetrics = evidenceModal.getByRole("heading", { name: "FLOOR METRICS" }).locator("..");
  await floorMetrics.locator(".telemetry-pill").first().click();
  const inspectorModal = page.locator(".modal-content").filter({ hasText: "TELEMETRY OBSERVATION & PROVENANCE" });
  await expect(inspectorModal).toContainText("CORROBORATED");
  await expect(inspectorModal).toContainText("Locator:");
});

test("Return to Live sequence restores the latest projection", async ({ page }) => {
  const latestSequence = await latestRuntimeSequence(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });

  const hud = page.locator('header[aria-label="Crawler HUD"]');

  await enterReplayByScrubbing(page);
  await selectSequence(page, 1);
  await expect(hud).toContainText("FLOOR 1");

  await slider.fill(String(latestSequence));

  await expect(slider).toHaveValue(String(latestSequence));
  await expect(hud).toContainText(`FLOOR ${latestFloorOrdinal}`);
  await expect(hud).toContainText("LVL 27");
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "true");
});

test("inventory browser and inspector resolve the same visible selection", async ({ page }) => {
  await page.getByRole("button", { name: "INVENTORY", exact: true }).click();

  const itemCards = page.locator("[class*='item']");
  await expect(itemCards).not.toHaveCount(0);
  await expect(itemCards.first()).toHaveClass(/selected/);

  const secondItem = itemCards.nth(1);
  await expect(secondItem).toBeVisible();
  const secondItemName =
    (await secondItem.getAttribute("aria-label"))?.replace(/ \([^)]+\)$/, "") ?? "";
  expect(secondItemName).not.toBe("");

  await page.getByRole("textbox", { name: "Search items" }).fill(secondItemName);

  const visibleCard = page.locator("[class*='item']").first();
  await expect(visibleCard).toHaveClass(/selected/);
  await expect(page.getByRole("heading", { name: secondItemName.toUpperCase() })).toBeVisible();

  await page.getByRole("textbox", { name: "Search items" }).fill("");
  await page.getByRole("combobox", { name: "Sort items" }).selectOption("oldest");
  const oldestCard = page.locator("[class*='item']").first();
  const oldestItemName =
    (await oldestCard.getAttribute("aria-label"))?.replace(/ \([^)]+\)$/, "") ?? "";
  await expect(oldestCard).toHaveClass(/selected/);
  await expect(page.getByRole("heading", { name: oldestItemName.toUpperCase() })).toBeVisible();
});

test("live interactions append events without rewriting historical state", async ({ page }) => {
  const latestSequence = await latestRuntimeSequence(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });

  await page.getByRole("button", { name: "INVENTORY", exact: true }).click();
  const firstItem = page.getByRole("button", { name: /\(/ }).first();
  await firstItem.click();
  const itemName = (await firstItem.getAttribute("aria-label"))?.replace(/ \([^)]+\)$/, "") ?? "";
  await page.getByRole("button", { name: /^LOCK/ }).click();

  const newMaxSeq = latestSequence + 1;
  await expect(slider).toHaveValue(String(newMaxSeq));
  await expect(page.getByRole("status")).toContainText(`Locked ${itemName}`);

  await enterReplayByScrubbing(page);
  await selectSequence(page, floor1EndSequence);
  const lockBtn = page.getByRole("button", { name: /^LOCK/ });
  await expect(lockBtn).toBeDisabled();

  await slider.fill(String(newMaxSeq));
  await expect(page.getByRole("button", { name: /UNLOCK/ })).toBeVisible();
});

test("timeline scrubber orientation row and session state update consistently on desktop and mobile viewports", async ({ page }) => {
  const statusBadge = page.getByTestId("replay-status-badge");
  const temporalContext = page.getByTestId("replay-temporal-context");
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });

  for (const viewport of [{ width: 1280, height: 800 }, { width: 375, height: 667 }]) {
    await page.setViewportSize(viewport);

    // Initial Live state
    await expect(statusBadge).toContainText("LIVE ●");
    await expect(temporalContext).toContainText("NOW");
    await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "true");

    // Scrub to historical position on Floor 1 (sequence 50) using real change event
    await selectSequence(page, 50);
    await expect(statusBadge).toContainText("HISTORICAL ●");
    await expect(temporalContext).toContainText("TIME UNKNOWN");
    await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");

    // Touch target height check
    const box = await slider.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      expect(box.height).toBeGreaterThanOrEqual(44);
    }

    // Fixed bottom dock check on mobile
    if (viewport.width <= 760) {
      const surface = page.locator("[aria-label='Replay controls']");
      const surfaceBox = await surface.boundingBox();
      expect(surfaceBox).not.toBeNull();
      if (surfaceBox) {
        expect(surfaceBox.y + surfaceBox.height).toBeCloseTo(viewport.height, -1);
      }
    }

    // No document-level horizontal overflow
    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(hasOverflow).toBe(false);

    // Scrub back to max sequence (Live edge) triggers actual returnToLive()
    const maxSeq = await latestRuntimeSequence(page);
    await selectSequence(page, maxSeq);

    await expect(statusBadge).toContainText("LIVE ●");
    await expect(temporalContext).toContainText("NOW");
    await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "true");
  }
});

test("notification attention indicator reflects current sequence deliveries at sequence 18 and sequence 19", async ({ page }) => {
  const bell = page.getByTestId("notification-bell");

  await enterReplayByScrubbing(page);

  // At sequence 18 (evt-f1-achievement-loner), a notification is delivered
  await selectSequence(page, 18);
  await expect(bell).toHaveAttribute("aria-label", "Notifications: 1 current notice");
  await expect(page.getByTestId("notification-count-badge")).toHaveText("1");

  // At sequence 19, no notification is delivered at this sequence -> masthead numeric indicator absent
  await selectSequence(page, 19);
  await expect(bell).toHaveAttribute("aria-label", "Notifications: no active notices");
  await expect(page.getByTestId("notification-count-badge")).toHaveCount(0);
});

test("static bundle renders its essential HUD at desktop and mobile sizes", async ({ page }, testInfo) => {
  await expect(page.getByRole("navigation", { name: "Main Navigation" })).toBeVisible();
  await expect(page.getByRole("slider", { name: "Selected timeline sequence" })).toBeVisible();
  const hud = page.locator('header[aria-label="Crawler HUD"]');
  await expect(hud).toBeVisible();
  await expect(hud).toContainText(`FLOOR ${latestFloorOrdinal}`);
  await expect(hud).toContainText("LVL 27");
  await expect(hud).not.toContainText("Audience");
  await expect(hud).not.toContainText("212,000,000,000");
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "true");

  if (testInfo.project.name === "mobile-chromium") {
    await expect(page.locator('[data-hud-composition="persistent"]')).toBeVisible();
    expect(page.viewportSize()?.width).toBeLessThanOrEqual(412);
  }
});
