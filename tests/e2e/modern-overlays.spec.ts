import { expect, test } from "@playwright/test";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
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

test("native <dialog> ignores stale queued close events from rapid close()/showModal()", async ({ page }) => {
  await page.getByRole("button", { name: "Open data tools" }).click();
  const dialog = page.locator('dialog[open][aria-label="System tools"]');
  await expect(dialog).toBeVisible();

  // Trigger async native close event immediately followed by synchronous reopen
  await dialog.evaluate((el) => {
    const d = el as HTMLDialogElement;
    d.close();
    d.showModal();
  });

  await page.waitForTimeout(250);
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => el.matches(":modal"))).toBe(true);
});

test("timeline navigation panel uses native [popover='auto'] and syncs light-dismiss/Esc state and trigger ARIA", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open timeline utility" });
  const panel = page.locator('[popover="auto"][aria-label="Timeline navigation panel"]');

  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toHaveAttribute("aria-controls", "timeline-controls-panel");
  await expect(panel).toHaveAttribute("id", "timeline-controls-panel");

  await openReplayContext(page);
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute("role", "region");
  expect(await panel.evaluate((el) => el.matches(":popover-open"))).toBe(true);

  // Dismiss via Escape
  await page.keyboard.press("Escape");
  await expect(panel).not.toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");

  // Reopen cleanly (verifies React toggle state stayed synced after native Esc dismiss)
  await openReplayContext(page);
  await expect(panel).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");

  // Light-dismiss by clicking outside the popover
  await page.mouse.click(8, 8);
  await expect(panel).not.toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");

  // Reopen cleanly again (verifies React toggle state stayed synced after light-dismiss)
  await openReplayContext(page);
  await expect(panel).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "Close timeline controls" }).click();
  await expect(panel).not.toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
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

test("[popover='manual'] toast avoids duplicate live announcements and resets pause state on hovered/focused dismiss", async ({ page }) => {
  await page.getByRole("button", { name: "INVENTORY", exact: true }).click();
  const firstItem = page.getByRole("button", { name: /\(/ }).first();
  await firstItem.click();
  const lockBtn = page.getByRole("button", { name: /^LOCK/ });
  await lockBtn.click();

  const toast = page.locator('[popover="manual"][role="status"]');
  await expect(toast).toBeVisible();
  await expect(toast).toHaveAttribute("aria-atomic", "true");
  expect(await toast.evaluate((el) => el.matches(":popover-open"))).toBe(true);

  // Toast announces via role="status" only; hidden polite region must not duplicate toast text
  const hiddenPolite = page.locator('[data-live-region="polite"]');
  await expect(hiddenPolite).toHaveText("");

  const dismissBtn = toast.getByRole("button", { name: "Dismiss notification" });
  await expect(dismissBtn).toBeVisible();
  await dismissBtn.focus();

  // Wait beyond the 3500ms auto-dismiss duration while focus is inside the toast
  await page.waitForTimeout(3900);
  await expect(toast).toBeVisible();

  // 1. Dismiss while FOCUSED via Enter -> next toast MUST auto-dismiss cleanly
  await dismissBtn.press("Enter");
  await expect(toast).not.toBeVisible();

  const unlockBtn = page.getByRole("button", { name: /^UNLOCK/ });
  await unlockBtn.click();
  await expect(toast).toBeVisible();
  await expect(toast).not.toBeVisible({ timeout: 5000 });

  // 2. Dismiss while HOVERED via click -> next toast MUST auto-dismiss cleanly
  await lockBtn.click();
  await expect(toast).toBeVisible();
  await dismissBtn.hover();
  await dismissBtn.click();
  await expect(toast).not.toBeVisible();

  // Move pointer away and trigger next toast
  await page.mouse.move(10, 10);
  await unlockBtn.click();
  await expect(toast).toBeVisible();
  await expect(toast).not.toBeVisible({ timeout: 5000 });
});

test("Equipment tab provenance opens hoisted drawer and respects Replay selectedSequence", async ({ page }) => {
  // Verify Equipment tab opens hoisted ItemProvenanceDrawer in Live mode (FEET slot has Enchanted Toe Ring)
  await page.getByRole("button", { name: "INVENTORY", exact: true }).click();
  await page.getByRole("button", { name: /^EQUIPMENT\b/ }).click();

  await page.getByRole("button", { name: /^FEET\b/ }).click();
  const toeRingCard = page
    .getByRole("button", { name: /Enchanted Toe Ring of the Splatter Skunk/i })
    .filter({ hasText: /EQUIPPED|LOCKED|UNKNOWN|COMMON|UNCOMMON|RARE|EPIC|LEGENDARY/i });
  await expect(toeRingCard).toBeVisible();
  await toeRingCard.click();

  const provenanceBtn = page.getByRole("button", { name: "PROVENANCE 🔍" });
  await expect(provenanceBtn).toBeVisible();
  await provenanceBtn.click();

  const toeRingAcq = compiledTimeline.events.find(
    (e) =>
      e.type === "ItemAcquired" &&
      /Toe Ring of the Splatter Skunk/i.test(("item" in e && e.item?.name) || e.summary || ""),
  );
  const toeRingEquip = compiledTimeline.events.find(
    (e) => e.type === "ItemEquipped" && /Toe Ring of the Splatter Skunk/i.test(e.summary ?? ""),
  );
  if (!toeRingAcq || !toeRingEquip) {
    throw new Error("Missing Enchanted Toe Ring acquisition/equip events in compiledTimeline");
  }
  const acqSeq = toeRingAcq.sequence;
  const equipSeq = toeRingEquip.sequence;

  const drawer = page.locator('dialog[open][aria-label="Item provenance"]');
  await expect(drawer).toBeVisible();
  // Live mode shows both acquisition and equip sequences
  const liveSeqs = await drawer.locator(".timeline-entry .seq").allTextContents();
  expect(liveSeqs).toContain(`SEQ #${acqSeq}`);
  expect(liveSeqs).toContain(`SEQ #${equipSeq}`);

  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);

  // Scrub to acquisition sequence: future equip event MUST be excluded
  await enterReplayByScrubbing(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await slider.fill(String(acqSeq));

  await page.getByRole("button", { name: /^FEET\b/ }).click();
  await expect(toeRingCard).toBeVisible();
  await toeRingCard.click();

  await expect(provenanceBtn).toBeVisible();
  await provenanceBtn.click();
  await expect(drawer).toBeVisible();

  const replaySeqs = await drawer.locator(".timeline-entry .seq").allTextContents();
  expect(replaySeqs.length).toBeGreaterThan(0);
  expect(replaySeqs).toContain(`SEQ #${acqSeq}`);
  expect(replaySeqs).not.toContain(`SEQ #${equipSeq}`);
  for (const text of replaySeqs) {
    const seqNum = Number(text.replace(/[^0-9]/g, ""));
    expect(seqNum).toBeLessThanOrEqual(acqSeq);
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

  // Verify ItemProvenanceDrawer timeline entries are native keyboard-activatable <button> elements unconditionally
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await slider.fill(String(await slider.getAttribute("max")));
  await page.getByRole("button", { name: "INVENTORY", exact: true }).click();
  await page.getByRole("button", { name: "PROVENANCE LIFECYCLE 🔍" }).click();

  const drawer = page.locator('dialog[open][aria-label="Item provenance"]');
  await expect(drawer).toBeVisible();
  const timelineBtn = drawer.locator("button.timeline-entry").first();
  await expect(timelineBtn).toBeVisible();
  await timelineBtn.focus();
  await expect(timelineBtn).toBeFocused();
  await timelineBtn.press("Enter");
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
