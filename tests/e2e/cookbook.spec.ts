import { expect, test } from "@playwright/test";
import { enterReplayByScrubbing } from "../helpers/replay";

test.describe("Cookbook hidden archive & 25th Edition scratchpad", () => {
  test("renders Archive with marginalia replies, 25th Edition scratchpad, Authors dossiers, and locked placeholder before Floor 4 Ch. 7", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/crawler-command-interface/");
    const nav = page.getByRole("navigation", { name: "Main Navigation" });
    await nav.getByRole("button", { name: /^COOKBOOK\b/ }).click();

    const cookbookView = page.getByTestId("cookbook-view");
    await expect(cookbookView).toBeVisible();
    await expect(cookbookView.getByRole("heading", { level: 1, name: "COOKBOOK" })).toBeVisible();
    await expect(cookbookView).toContainText("COVER: BLANK VOLUME");

    // Archive shows prior-author entries and indented marginalia replies
    const archive = page.getByTestId("cookbook-archive");
    await expect(archive).toBeVisible();
    await expect(archive).toContainText("Rosetta Thagra");
    await expect(archive).toContainText("MARGINALIA & CROSS-AUTHOR REPLIES");

    // Switch to By Edition ordering
    await archive.getByRole("button", { name: /BY EDITION/i }).click();
    await expect(archive.getByRole("button", { name: /BY EDITION/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Switch to 25TH EDITION sub-tab
    await cookbookView.getByRole("button", { name: /^25TH EDITION/i }).click();
    const edition25 = page.getByTestId("cookbook-edition25");
    await expect(edition25).toBeVisible();
    await expect(edition25).toContainText("MULTI-PAGE SPLIT DRAFTS");

    // Switch to AUTHORS sub-tab and verify Carl-POV firewall (no Dr. P. Hu leak)
    await cookbookView.getByRole("button", { name: /^AUTHORS/i }).click();
    const authors = page.getByTestId("cookbook-authors");
    await expect(authors).toBeVisible();
    await expect(authors).toContainText("Porthus");
    await expect(authors).not.toContainText("Dr. P. Hu");

    if (isMobile) {
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow).toBe(false);
    }

    // Scrub backward to SEQ #1 -> locked placeholder with Prize Carousel / Escape Plan notice
    await enterReplayByScrubbing(page);
    await page.getByRole("slider", { name: "Selected timeline sequence" }).fill("1");
    const locked = page.getByTestId("locked-tab-placeholder");
    await expect(locked).toBeVisible();
    await expect(locked).toContainText("Escape Plan");
  });
});
