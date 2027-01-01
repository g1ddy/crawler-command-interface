import { test, expect } from "@playwright/test";

test("MAP renders interactive Floors 1-6 charts, switches across Floors 4-6, inspects pins, and enforces fog-of-war on backward scrub", async ({ page }) => {
  await page.goto("/?tab=map");

  const mapView = page.getByTestId("map-view");
  await expect(mapView).toBeVisible();

  const mapStage = mapView.getByTestId("map-stage");
  const inspector = mapView.getByTestId("map-location-inspector");

  // Floor 4: The Iron Tangle
  await mapView.getByRole("button", { name: /FLOOR 4/i }).click();
  await expect(mapView.getByRole("heading", { level: 1 })).toContainText("Floor 4 · The Iron Tangle");
  await expect(mapStage.locator("img")).toBeVisible();
  await mapStage.getByRole("button", { name: /The Abyss/i }).click();
  await expect(inspector).toContainText("The Abyss (Station 436)");
  await expect(inspector).toContainText("JUMP TO SEQ #");

  // Floor 5: The Bubbles (Bubble #543)
  await mapView.getByRole("button", { name: /FLOOR 5/i }).click();
  await expect(mapView.getByRole("heading", { level: 1 })).toContainText("Floor 5 · The Bubbles (Bubble #543)");
  await mapStage.getByRole("button", { name: /Necropolis of Anser/i }).click();
  await expect(inspector).toContainText("Subterranean · Necropolis of Anser");

  // Floor 6: The Hunting Grounds
  await mapView.getByRole("button", { name: /FLOOR 6/i }).click();
  await expect(mapView.getByRole("heading", { level: 1 })).toContainText("Floor 6 · The Hunting Grounds");
  await mapStage.getByRole("button", { name: /Masquerade Palace/i }).click();
  await expect(inspector).toContainText("The Butcher's Masquerade Palace");

  // Switch to Floor 1 and scrub back to sequence 2 (evt-f1-entered) -> only 1 pin discovered
  await mapView.getByRole("button", { name: /FLOOR 1/i }).click();
  const scrubber = page.getByRole("slider", { name: /timeline/i });
  await scrubber.fill("2");
  await scrubber.dispatchEvent("input");
  await scrubber.dispatchEvent("change");

  await expect(mapView).toContainText("1 OF 7 LOCATIONS CHARTED");
  await expect(mapStage.getByRole("button")).toHaveCount(1);
});
