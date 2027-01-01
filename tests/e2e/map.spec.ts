import { test, expect } from "@playwright/test";

test("MAP renders interactive Floors 1-3 charts, switches floors, inspects pins, and enforces fog-of-war on backward scrub", async ({ page }) => {
  await page.goto("/?tab=map");

  const mapView = page.getByTestId("map-view");
  await expect(mapView).toBeVisible();

  // At Live (Floor 7), Floors 1-3 switcher chips are available; click Floor 3 Over City
  await mapView.getByRole("button", { name: /FLOOR 3/i }).click();
  await expect(mapView.getByRole("heading", { level: 1 })).toContainText("Floor 3 · The Over City");

  const mapStage = mapView.getByTestId("map-stage");
  await expect(mapStage.locator("img")).toBeVisible();

  // Click a pin on Floor 3 and verify location inspector updates
  await mapStage.getByRole("button", { name: /Desperado Club/i }).click();
  const inspector = mapView.getByTestId("map-location-inspector");
  await expect(inspector).toContainText("Desperado Club (Silk Road)");
  await expect(inspector).toContainText("JUMP TO SEQ #");

  // Switch to Floor 1 and scrub back to sequence 2 (evt-f1-entered) -> only 1 pin discovered
  await mapView.getByRole("button", { name: /FLOOR 1/i }).click();
  const scrubber = page.getByRole("slider", { name: /timeline/i });
  await scrubber.fill("2");
  await scrubber.dispatchEvent("input");
  await scrubber.dispatchEvent("change");

  await expect(mapView).toContainText("1 OF 7 LOCATIONS CHARTED");
  await expect(mapStage.getByRole("button")).toHaveCount(1);
});
