import { expect, test } from "@playwright/test";

test("RATINGS renders replay-aware Sponsorship panel with crawler filters and hides it on Floors 1-3", async ({ page }) => {
  await page.goto("/?tab=ratings");

  const sponsorPanel = page.getByRole("region", { name: "Formal Sponsorship Contracts" });
  await expect(sponsorPanel).toBeVisible();
  await expect(sponsorPanel).toContainText("3 / 3 SLOTS");

  // Default filter is CARL: 3 active slots + 1 voided contract (Valtay)
  const filterGroup = sponsorPanel.getByRole("group", { name: "Filter sponsorships by crawler" });
  await expect(filterGroup.getByRole("button", { name: /^CARL \(4\)$/ })).toHaveAttribute("aria-pressed", "true");
  await expect(sponsorPanel).toContainText("The Plenty");
  await expect(sponsorPanel).toContainText("Open Intellect Pacifist Action Network (OIPAN)");
  await expect(sponsorPanel).toContainText("The Apothecary");
  await expect(sponsorPanel).toContainText("Valtay Corporation");
  await expect(sponsorPanel).toContainText("VOIDED");

  // Switch to DONUT to inspect Empress D'nadia and Veriluxx
  await filterGroup.getByRole("button", { name: /^DONUT \(3\)$/ }).click();
  await expect(sponsorPanel).toContainText("Empress D'nadia");
  await expect(sponsorPanel).toContainText("Veriluxx RealPet Companions");

  // Scrub back to Floor 3: Sponsorship panel must not appear on Floors 1-3
  const slider = page.locator('input[type="range"]').first();
  await slider.fill("10");
  await expect(sponsorPanel).toHaveCount(0);
});
