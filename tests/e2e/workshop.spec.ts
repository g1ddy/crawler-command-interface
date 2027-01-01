import { test, expect } from "@playwright/test";

test("WORKSHOP renders unlocked studio workstations and recipes at Live, shows verbatim lock notice before Floor 4 Ch. 4, and jumps to unlock", async ({ page }) => {
  await page.goto("/?tab=workshop");

  const workshop = page.getByTestId("workshop-view");
  await expect(workshop).toBeVisible();
  await expect(workshop.getByRole("heading", { level: 1 })).toContainText("Crafting Studio & Ordnance");
  await expect(workshop).toContainText("Sapper's Table");
  await expect(workshop).toContainText("LVL 5 · ADVANCED BOMBER'S STUDIO");
  await expect(workshop).toContainText("Summoning Traps");
  await expect(workshop).toContainText("DEMOLITIONS & TRAP SKILLS");
  await expect(workshop).toContainText("Trap Engineer");
  await expect(workshop).toContainText("Find Trap");
  await expect(workshop).toContainText("Backfire");
  await expect(workshop).toContainText("Bomo's Nitro Sludge Bomb");

  // Filter chips narrow recipes cleanly
  const fieldFilter = workshop.getByRole("button", { name: /FIELD-CRAFTED/i });
  await fieldFilter.click();
  await expect(fieldFilter).toHaveAttribute("aria-pressed", "true");
  await expect(workshop).toContainText("Carl's Jug O' Boom");
  await expect(workshop).not.toContainText("Bomo's Nitro Sludge Bomb");

  // Scrub back to sequence 1 -> locked placeholder with verbatim canon notice
  const scrubber = page.getByRole("slider", { name: /timeline/i });
  await scrubber.fill("1");
  await scrubber.dispatchEvent("input");
  await scrubber.dispatchEvent("change");

  const placeholder = page.getByTestId("locked-tab-placeholder");
  await expect(placeholder).toBeVisible();
  await expect(placeholder).toContainText("standing in front of a Sapper's Table");
  expect(page.url()).toContain("tab=workshop");

  // Jump to unlock recovers WorkshopView at Floor 4 Ch. 4
  await placeholder.getByRole("button", { name: /JUMP TO UNLOCK/i }).click();
  await expect(workshop).toBeVisible();
  await expect(workshop).toContainText("LVL 1 · PLACED");
});
