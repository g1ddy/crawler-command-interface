import { expect, test } from "@playwright/test";
import { enterReplayByScrubbing, openReplayContext } from "../helpers/replay";

const pagesPath = "/crawler-command-interface/";

test.beforeEach(async ({ page }) => {
  await page.goto(pagesPath);
});

test("native <dialog> supports closedby='any' light-dismiss and nested double-Esc", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open data tools" });
  await trigger.click();

  const dialog = page.locator('dialog[open][aria-label="System tools"]');
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("closedby", "any");
  await expect(dialog).not.toHaveAttribute("role", "dialog");
  await expect(dialog).not.toHaveAttribute("aria-modal");

  // Click strictly outside the dialog bounding box to trigger native light-dismiss
  const box = await dialog.boundingBox();
  expect(box).not.toBeNull();
  if (box) {
    const outsideX = Math.max(4, box.x - 16);
    const outsideY = Math.max(4, box.y + box.height / 2);
    await page.mouse.click(outsideX, outsideY);
  }
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();

  // Nested stack: Timeline evidence -> Telemetry provenance
  await enterReplayByScrubbing(page);
  await page.getByRole("slider", { name: "Selected timeline sequence" }).fill("50");
  await openReplayContext(page);
  await page.getByRole("button", { name: "📡 TELEMETRY", exact: true }).click();

  const parent = page.locator('dialog[open][aria-label="Timeline evidence"]');
  await expect(parent).toBeVisible();
  const pill = parent.locator("button.telemetry-pill").first();
  await pill.click();

  const child = page.locator('dialog[open][aria-label="Telemetry provenance"]');
  await expect(child).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(child).toHaveCount(0);
  await expect(parent).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(parent).toHaveCount(0);
});

test("timeline navigation panel uses native [popover='auto'] and syncs light-dismiss/Esc state", async ({ page }) => {
  await openReplayContext(page);

  const panel = page.locator('[popover="auto"][aria-label="Timeline navigation panel"]');
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute("role", "region");
  expect(await panel.evaluate((el) => el.matches(":popover-open"))).toBe(true);

  // Dismiss via Escape
  await page.keyboard.press("Escape");
  await expect(panel).not.toBeVisible();

  // Reopen cleanly (verifies React toggle state stayed synced after native Esc dismiss)
  await openReplayContext(page);
  await expect(panel).toBeVisible();

  // Light-dismiss by clicking outside the popover
  await page.mouse.click(8, 8);
  await expect(panel).not.toBeVisible();

  // Reopen cleanly again (verifies React toggle state stayed synced after light-dismiss)
  await openReplayContext(page);
  await expect(panel).toBeVisible();
  await page.getByRole("button", { name: "Close timeline controls" }).click();
  await expect(panel).not.toBeVisible();
});

test("permanent polite and assertive live regions exist outside <main> and lack inert attribute during modal dialog", async ({ page }) => {
  const checkLiveRegions = async () =>
    page.evaluate(() => {
      const main = document.querySelector("main");
      const polite = document.querySelector('[data-live-region="polite"]');
      const assertive = document.querySelector('[data-live-region="assertive"]');
      return {
        politeExists: Boolean(polite),
        assertiveExists: Boolean(assertive),
        politeOutsideMain: Boolean(polite && main && !main.contains(polite)),
        assertiveOutsideMain: Boolean(assertive && main && !main.contains(assertive)),
        politeAriaLive: polite?.getAttribute("aria-live"),
        assertiveAriaLive: assertive?.getAttribute("aria-live"),
        politeInertAttr: Boolean(polite?.closest("[inert]")),
        assertiveInertAttr: Boolean(assertive?.closest("[inert]")),
      };
    });

  const initial = await checkLiveRegions();
  expect(initial).toEqual({
    politeExists: true,
    assertiveExists: true,
    politeOutsideMain: true,
    assertiveOutsideMain: true,
    politeAriaLive: "polite",
    assertiveAriaLive: "assertive",
    politeInertAttr: false,
    assertiveInertAttr: false,
  });

  await page.getByRole("button", { name: "Open data tools" }).click();
  await expect(page.locator('dialog[open][aria-label="System tools"]')).toBeVisible();

  const duringModal = await checkLiveRegions();
  expect(duringModal.politeOutsideMain).toBe(true);
  expect(duringModal.assertiveOutsideMain).toBe(true);
  expect(duringModal.politeInertAttr).toBe(false);
  expect(duringModal.assertiveInertAttr).toBe(false);
});

test("[popover='manual'] toast pauses auto-dismiss while focused and dismisses via close button", async ({ page }) => {
  await page.getByRole("button", { name: "INVENTORY", exact: true }).click();
  const firstItem = page.getByRole("button", { name: /\(/ }).first();
  await firstItem.click();
  await page.getByRole("button", { name: /^LOCK/ }).click();

  const toast = page.locator('[popover="manual"][role="status"]');
  await expect(toast).toBeVisible();
  expect(await toast.evaluate((el) => el.matches(":popover-open"))).toBe(true);

  const dismissBtn = toast.getByRole("button", { name: "Dismiss notification" });
  await expect(dismissBtn).toBeVisible();
  await dismissBtn.focus();

  // Wait beyond the 3500ms auto-dismiss duration while focus is inside the toast
  await page.waitForTimeout(3900);
  await expect(toast).toBeVisible();

  // Dismiss explicitly via the accessible close button
  await dismissBtn.click();
  await expect(toast).not.toBeVisible();
});

test("Equipment tab provenance opens hoisted drawer and respects Replay selectedSequence", async ({ page }) => {
  // First verify Equipment tab opens ItemProvenanceDrawer in Live mode
  await page.getByRole("button", { name: "INVENTORY", exact: true }).click();
  await page.getByRole("button", { name: /^EQUIPMENT\b/ }).click();

  // Pick a slot that has candidate gear if TORSO doesn't
  let provenanceBtn = page.getByRole("button", { name: "PROVENANCE 🔍" });
  if ((await provenanceBtn.count()) === 0) {
    const slots = page.locator('button:has(small)').filter({ hasNotText: "— Empty Slot" });
    const slotCount = await slots.count();
    for (let i = 0; i < slotCount; i++) {
      await slots.nth(i).click();
      const candidate = page.locator("button").filter({ hasText: /EQUIPPED|LOCKED|COMMON|UNCOMMON|RARE|EPIC|LEGENDARY/i }).first();
      if ((await candidate.count()) > 0) {
        await candidate.click();
        if ((await provenanceBtn.count()) > 0) break;
      }
    }
  }

  await expect(provenanceBtn).toBeVisible();
  await provenanceBtn.click();

  const drawer = page.locator('dialog[open][aria-label="Item provenance"]');
  await expect(drawer).toBeVisible();

  // Close drawer, scrub to an early sequence, and ensure no future sequence appears inside provenance timeline
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);

  await enterReplayByScrubbing(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await slider.fill("30");

  provenanceBtn = page.getByRole("button", { name: "PROVENANCE 🔍" });
  if ((await provenanceBtn.count()) > 0) {
    await provenanceBtn.click();
    await expect(drawer).toBeVisible();
    const seqTexts = await drawer.locator(".timeline-entry .seq").allTextContents();
    for (const text of seqTexts) {
      const seqNum = Number(text.replace(/[^0-9]/g, ""));
      expect(seqNum).toBeLessThanOrEqual(30);
    }
  }
});

test("TimelineHistory and ItemProvenanceDrawer entries are native keyboard-activatable buttons", async ({ page }) => {
  await openReplayContext(page);
  await page.getByRole("button", { name: "📜 HISTORY", exact: true }).click();

  const historyDialog = page.locator('dialog[open][aria-label="Timeline history"]');
  await expect(historyDialog).toBeVisible();

  const firstEntryBtn = historyDialog.locator("article.typed-log-entry button.typed-log-button").first();
  await expect(firstEntryBtn).toBeVisible();
  await firstEntryBtn.focus();
  await expect(firstEntryBtn).toBeFocused();
  await firstEntryBtn.press("Enter");
  await expect(historyDialog).toHaveCount(0);

  // Also verify ItemProvenanceDrawer timeline entries are native <button> elements
  await page.getByRole("slider", { name: "Selected timeline sequence" }).fill(
    String(await page.getByRole("slider", { name: "Selected timeline sequence" }).getAttribute("max")),
  );
  await page.getByRole("button", { name: "INVENTORY", exact: true }).click();
  await page.getByRole("button", { name: "PROVENANCE LIFECYCLE 🔍" }).click();

  const drawer = page.locator('dialog[open][aria-label="Item provenance"]');
  await expect(drawer).toBeVisible();
  const timelineBtn = drawer.locator("button.timeline-entry").first();
  if ((await timelineBtn.count()) > 0) {
    await timelineBtn.focus();
    await expect(timelineBtn).toBeFocused();
    await timelineBtn.press("Enter");
  }
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
});

test("landmark hierarchy keeps header, nav, and aside outside <main>", async ({ page }) => {
  const landmarks = await page.evaluate(() => {
    const main = document.querySelector("main#crawler-workspace");
    const header = document.querySelector('header[aria-label="Crawler HUD"]');
    const nav = document.querySelector('nav[aria-label="Main Navigation"]');
    const aside = document.querySelector('aside[aria-label="Replay controls"]');
    return {
      mainCount: document.querySelectorAll("main").length,
      h1Count: document.querySelectorAll("h1").length,
      headerOutsideMain: Boolean(header && main && !main.contains(header)),
      navOutsideMain: Boolean(nav && main && !main.contains(nav)),
      asideOutsideMain: Boolean(aside && main && !main.contains(aside)),
    };
  });

  expect(landmarks).toEqual({
    mainCount: 1,
    h1Count: 1,
    headerOutsideMain: true,
    navOutsideMain: true,
    asideOutsideMain: true,
  });

  // Check duplicate h1 fix on Notifications & Skills views as well
  await page.getByRole("button", { name: "NOTIFICATIONS", exact: true }).click();
  expect(await page.locator("main h1").count()).toBe(1);

  await page.getByRole("button", { name: "SKILLS", exact: true }).click();
  expect(await page.locator("main h1").count()).toBe(1);

  await page.getByRole("button", { name: "CRAWLER", exact: true }).click();
  await page.getByRole("button", { name: "HEALTH / CONDITIONS", exact: true }).click();
  expect(await page.locator("main h1").count()).toBe(1);
});
