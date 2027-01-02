import { expect, test } from "@playwright/test";

test.describe("Paper-doll equipment view and loadout presets", () => {
  test("navigates mini paper-doll summary, quick-swaps gear, saves/applies loadouts, and inspects companion anatomies", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/crawler-command-interface/");
    await page.getByRole("navigation", { name: "Main Navigation" }).getByRole("button", { name: "INVENTORY", exact: true }).click();

    // Mini paper-doll summary jumps straight to the clicked slot
    const summaryPanel = page.getByRole("region", { name: "EQUIPPED GEAR · PAPER DOLL" });
    await expect(summaryPanel).toBeVisible();
    await summaryPanel.getByRole("button", { name: /^NECK\b/ }).click();

    const paperDoll = page.getByRole("group", { name: "Carl equipment paper doll" });
    await expect(paperDoll).toBeVisible();
    await expect(page.getByText(/ADAPTIVE LOADOUT/)).toBeVisible();
    await expect(page.getByText("SLOT INSPECTOR · NECK")).toBeVisible();

    // Quick-swap alternate cloak in 1 click
    const quickSwapBtn = page.getByRole("button", {
      name: "Quick equip Enchanted Nightgaunt Cloak of Stoutness",
    });
    await expect(quickSwapBtn).toBeVisible();
    await quickSwapBtn.click();
    await expect(page.getByRole("heading", { name: "ENCHANTED NIGHTGAUNT CLOAK OF STOUTNESS", exact: true })).toBeVisible();

    // Save current loadout preset
    await page.getByRole("textbox", { name: "Loadout preset name" }).fill("Tactical Cloak Swap");
    await page.getByRole("button", { name: "SAVE CURRENT" }).click();
    const presetsRegion = page.getByRole("region", { name: "Equipment loadout presets" });
    const customCard = presetsRegion.locator("article").filter({ hasText: "Tactical Cloak Swap" });
    await expect(customCard).toBeVisible();
    await expect(customCard).toContainText("ACTIVE");

    // Apply Canon Baseline in 1 click to restore original gear
    const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
    const seqBeforeBaseline = Number(await slider.inputValue());
    const baselineCard = presetsRegion.locator("article").filter({ hasText: "Canon Baseline" });
    await baselineCard.getByRole("button", { name: "APPLY" }).click();
    await expect(slider).toHaveValue(String(seqBeforeBaseline + 1));
    await expect(page.getByRole("heading", { name: "ENCHANTED NECKLACE OF HAUTE BOURGEOISIE", exact: true })).toBeVisible();

    // Re-apply saved custom loadout
    await customCard.getByRole("button", { name: "APPLY" }).click();
    await expect(page.getByRole("heading", { name: "ENCHANTED NIGHTGAUNT CLOAK OF STOUTNESS", exact: true })).toBeVisible();

    // Switch to Mongo velociraptor paper doll
    await page.getByRole("button", { name: "MONGO · VELOCIRAPTOR" }).click();
    const mongoDoll = page.getByRole("group", { name: /Mongo .* equipment paper doll/i });
    await expect(mongoDoll).toBeVisible();
    await expect(mongoDoll.getByRole("button", { name: /^FANGS\b/ })).toBeVisible();
    await expect(mongoDoll.getByRole("button", { name: /^NECK\b/ })).toBeVisible();
    await expect(mongoDoll.getByRole("button", { name: /^BACK\b/ })).toBeVisible();

    // Switch to Donut feline paper doll
    await page.getByRole("button", { name: "DONUT · PERSIAN" }).click();
    const donutDoll = page.getByRole("group", { name: /Princess Donut equipment paper doll/i });
    await expect(donutDoll).toBeVisible();
    await expect(page.getByRole("heading", { name: "Enchanted Anklet of the Fallen Oak", exact: true })).toBeVisible();

    if (isMobile) {
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow).toBe(false);
    }

    // Verify PET tab also shows Mongo's velociraptor paper doll
    await page.getByRole("navigation", { name: "Main Navigation" }).getByRole("button", { name: "PET", exact: true }).click();
    await expect(page.getByRole("group", { name: "Mongo equipment paper doll" })).toBeVisible();
  });
});
