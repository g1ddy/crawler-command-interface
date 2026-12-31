import { expect, test, type Page } from "@playwright/test";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { openReplayContext, enterReplayByScrubbing } from "../helpers/replay";

const boundary = (type: string) => {
  const event = compiledTimeline.events.find(event => event.type === type);
  if (!event) throw new Error(`Missing canonical ${type} boundary`);
  return event.sequence;
};
const navigation = (page: Page) => page.getByRole("navigation", { name: "Main Navigation" });

test.beforeEach(async ({ page }) => {
  await page.goto("/crawler-command-interface/");
});

for (const [domain, eventType] of [["PARTY", "PartyFormed"], ["PET", "PetAcquired"], ["MESSAGES", "ChatChannelUnlocked"]]) {
  test(`${domain} enters at its sourced boundary, shows in-tab locked placeholder on backward scrub, and recovers on forward scrub`, async ({ page }) => {
    await enterReplayByScrubbing(page);
    const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
    const sequence = boundary(eventType);
    const maxSeq = await slider.getAttribute("max");
    const destination = navigation(page).getByRole("button", { name: domain, exact: true });
    await slider.fill(String(sequence - 1));
    await expect(destination).toHaveCount(0);
    await slider.fill(String(sequence));
    await destination.click();
    await expect(destination).toHaveAttribute("aria-pressed", "true");
    await slider.fill(String(sequence - 1));
    await expect(destination).toHaveAttribute("aria-pressed", "true");
    await expect(destination).toHaveAttribute("data-locked", "true");
    await expect(page.getByTestId("locked-tab-placeholder")).toBeVisible();
    await expect(slider).toHaveValue(String(sequence - 1));
    await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");
    if (maxSeq) await slider.fill(maxSeq);
    await expect(page.getByTestId("locked-tab-placeholder")).toHaveCount(0);
    await expect(destination).toHaveAttribute("aria-pressed", "true");
    await expect(destination).not.toHaveAttribute("data-locked", "true");
    await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "true");
  });
}

test("early HUD readings remain unknown rather than displaying causal defaults", async ({ page }) => {
  await enterReplayByScrubbing(page);
  await page.getByRole("slider", { name: "Selected timeline sequence" }).fill("1");

  // Open the timeline utility and check telemetry
  await openReplayContext(page);
  const telemetryBtn = page.getByRole("button", { name: "📡 TELEMETRY", exact: true });
  await telemetryBtn.click();

  const telemetryPanel = page.getByRole("dialog", { name: "Timeline evidence" });
  await expect(telemetryPanel).toContainText("No condition or attribute observations at this sequence");

  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
});


test("crawler feature retains keyboard-accessible mana evidence inspection outside the masthead", async ({ page }) => {
  await enterReplayByScrubbing(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  const manaObs = (compiledTimeline.observations ?? []).find((obs) => obs.id === "obs-f1-magic-baseline");
  if (!manaObs) throw new Error("Missing obs-f1-magic-baseline observation");
  await slider.fill(String(manaObs.sequence));

  await page.getByRole("button", { name: "HEALTH / CONDITIONS", exact: true }).click();

  // The persistent masthead stays compact; sourced vital evidence remains inspectable in its feature view.
  const manaLabel = page.locator("span").filter({ hasText: /^MANA/ }).first();
  await expect(manaLabel).toBeVisible();
  const manaEvidence = manaLabel.locator(".telemetry-pill");
  await expect(manaEvidence).toHaveRole("button");
  await expect(manaEvidence).toContainText("SOURCE");

  await manaEvidence.focus();
  await manaEvidence.press("Enter");
  const inspector = page.getByRole("dialog", { name: "Telemetry provenance", exact: true });
  await expect(inspector).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(inspector).toHaveCount(0);
});

test("System Tools traps focus, blocks navigation shortcuts, and restores its trigger", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open data tools" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "System tools", exact: true });
  const first = dialog.getByRole("button").first();
  await expect(first).toBeFocused();
  // Tab moves within the dialog's focus order
  await page.keyboard.press("Tab");
  expect(
    await page.evaluate(() => Boolean(document.activeElement?.closest("dialog[open]"))),
  ).toBe(true);
  // Shift+Tab from first control never focuses any element in the inert background document
  await first.focus();
  await first.press("Shift+Tab");
  expect(
    await page.evaluate(() => {
      const active = document.activeElement;
      return !active || active === document.body || Boolean(active.closest("dialog[open]"));
    }),
  ).toBe(true);
  // Symmetric check: Tab from last control never focuses any element in the inert background document
  const last = dialog.getByRole("button").last();
  await last.focus();
  await last.press("Tab");
  expect(
    await page.evaluate(() => {
      const active = document.activeElement;
      return !active || active === document.body || Boolean(active.closest("dialog[open]"));
    }),
  ).toBe(true);
  await first.focus();
  await first.press("2");
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => el.matches(":modal"))).toBe(true);
  // Real browser AX tree excludes background navigation while native <dialog>.showModal() is open.
  const axSnapshot = JSON.stringify(await page.accessibility.snapshot());
  expect(axSnapshot).not.toContain("Main Navigation");
  expect(axSnapshot).toContain("System tools");
  await dialog.getByRole("textbox", { name: "Timeline JSON" }).fill("{");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(navigation(page).getByRole("button", { name: "CRAWLER", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("closing a nested inspector restores the parent evidence surface", async ({ page }) => {
  await enterReplayByScrubbing(page);
  await page.getByRole("slider", { name: "Selected timeline sequence" }).fill("50");
  await openReplayContext(page);
  const trigger = page.getByRole("button", { name: "📡 TELEMETRY", exact: true });
  await trigger.click();
  const parent = page.getByRole("dialog", { name: "Timeline evidence", exact: true });
  const reading = parent.locator(".telemetry-pill").first();
  await expect(reading).toBeVisible();
  await reading.click();
  await expect(page.getByRole("dialog", { name: "Telemetry provenance", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(parent).toBeVisible();
  await expect(reading).toBeFocused();
  await page.keyboard.press("Escape");

  // Closing the timeline evidence modal leaves the application in non-modal state.
  // Because the timeline panel was already closed, its trigger disconnected,
  // and ModalBoundary gracefully falls back. Assert the modal is fully closed.
  await expect(page.getByRole("dialog", { name: "Timeline evidence" })).toHaveCount(0);
});

test("Persistent shell reflows without viewport overflow and supports reduced motion", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enterReplayByScrubbing(page);
  await expect(page.getByRole("slider", { name: "Selected timeline sequence" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const hud = page.locator('[data-hud-composition="persistent"]');
  await expect(hud).toBeVisible();
  const target = await page.getByRole("button", { name: "Open data tools" }).boundingBox();
  expect(target?.height).toBeGreaterThanOrEqual(44);
  if (testInfo.project.name === "mobile-chromium") {
    await page.screenshot({ path: testInfo.outputPath("authority-mobile.png"), fullPage: true });
  }
});

test("Primary navigation scrolls horizontally at narrow viewports and pairs utilities", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  const navContainer = navigation(page);
  await expect(navContainer).toBeVisible();

  // Verify navigation container is horizontally scrollable when destinations exceed viewport width
  const isHorizontallyScrollable = await navContainer.evaluate(
    (el) => el.scrollWidth > el.clientWidth,
  );
  expect(isHorizontallyScrollable).toBe(true);

  // Verify document itself does not acquire horizontal overflow
  const noDocumentOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(noDocumentOverflow).toBe(true);

  // Verify all available destination buttons are present in canonical order and meet 44px min height
  const buttons = navContainer.getByRole("button");
  const count = await buttons.count();
  expect(count).toBeGreaterThan(0);

  for (let i = 0; i < count; i++) {
    const btn = buttons.nth(i);
    await expect(btn).toBeAttached();
    const box = await btn.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }

  // Exercise a destination outside initial visible area: scroll into view and activate
  const lastBtn = buttons.last();
  await lastBtn.scrollIntoViewIfNeeded();
  await expect(lastBtn).toBeVisible();
  await lastBtn.click();
  await expect(lastBtn).toHaveAttribute("aria-pressed", "true");

  // Verify TIMELINE and SYSTEM TOOLS are rendered in the same responsive row at narrow viewport
  const timelineBtn = page.getByRole("button", { name: "Open timeline utility" });
  const toolsBtn = page.getByRole("button", { name: "Open data tools" });

  await expect(timelineBtn).toBeVisible();
  await expect(toolsBtn).toBeVisible();

  const timelineBox = await timelineBtn.boundingBox();
  const toolsBox = await toolsBtn.boundingBox();

  expect(timelineBox?.height).toBeGreaterThanOrEqual(44);
  expect(toolsBox?.height).toBeGreaterThanOrEqual(44);

  // Paired in the same row: vertical positions match
  expect(timelineBox && toolsBox && Math.abs(timelineBox.y - toolsBox.y) < 2).toBe(true);
  // Positioned side-by-side
  expect(timelineBox && toolsBox && toolsBox.x > timelineBox.x).toBe(true);

  // Verify neither utility causes document-level overflow
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("Primary navigation supports keyboard focus and desktop bar layout", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const navContainer = navigation(page);
  await expect(navContainer).toBeVisible();

  // Desktop navigation container requires no horizontal scrolling
  const noScrollDesktop = await navContainer.evaluate(
    (el) => el.scrollWidth <= el.clientWidth,
  );
  expect(noScrollDesktop).toBe(true);

  // Test keyboard navigation (Tab focus) through navigation buttons
  const crawlerBtn = navContainer.getByRole("button", { name: "CRAWLER" });
  await crawlerBtn.focus();
  await expect(crawlerBtn).toBeFocused();

  await page.keyboard.press("Tab");
  const inventoryBtn = navContainer.getByRole("button", { name: "INVENTORY" });
  await expect(inventoryBtn).toBeFocused();
});

test("Primary navigation attention badge appears only for current-sequence deliveries and clears on progression while history persists", async ({ page }) => {
  const navContainer = navigation(page);
  await expect(navContainer).toBeVisible();

  // Navigate to sequence 18, which has a delivered achievement notification
  await enterReplayByScrubbing(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await slider.fill("18");

  const noticeBtn = navContainer.getByRole("button", { name: /NOTIFICATIONS/ });
  await expect(noticeBtn).toBeVisible();

  // At sequence 18, the badge must be visible with count 1
  const badge = page.getByTestId("nav-badge-notifications");
  await expect(badge).toBeVisible();
  await expect(badge).toHaveText("1");

  // Accessibility check on the button
  await expect(noticeBtn).toHaveAttribute("aria-label", /NOTIFICATIONS · 1 notification at selected sequence/);
  // Verify the badge itself is decorative
  await expect(badge).toHaveAttribute("aria-hidden", "true");

  // Step forward to sequence 19, where no notification is delivered
  await slider.fill("19");

  // At sequence 19, the badge must disappear since there are no active alerts and no new current-sequence deliveries
  await expect(badge).toHaveCount(0);
  // The aria-label is removed or reverts to undefined when no badge is present
  const updatedLabel = await noticeBtn.getAttribute("aria-label");
  expect(updatedLabel).toBeNull();

  // Verify notification history is still accessible via the view
  await noticeBtn.click();
  await expect(noticeBtn).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "NOTIFICATIONS", exact: true })).toBeVisible();

  // The history should still render the notification delivered at sequence 18
  const historyItem = page.getByText("Loner");
  await expect(historyItem).toBeVisible();
});

test("layout integration: Live mode has compact scrubber, scrubbing enters Replay", async ({ page }) => {
  // Assert the shared dock exists
  const dock = page.getByRole("complementary", { name: "Replay controls" });
  await expect(dock).toBeVisible();

  // Assert the timeline slider is visible
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await expect(slider).toBeVisible();

  // Assert LIVE mode initially
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "true");

  // Assert there are zero Return to Live buttons
  await expect(page.getByRole("button", { name: /Return to Live/i })).toHaveCount(0);

  // Scrub the slider directly from Live
  await enterReplayByScrubbing(page);

  // Assert the session is now Replay
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");

  // Scrubbing to max sequence returns to Live
  const maxSeq = await slider.getAttribute("max");
  if (maxSeq) await slider.fill(maxSeq);

  // Assert Live mode again
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "true");
  await expect(slider).toBeVisible();
});
