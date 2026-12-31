import { expect, test, type Page } from "@playwright/test";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { enterReplayByScrubbing } from "../helpers/replay";

const pagesPath = "/crawler-command-interface/";
const navigation = (page: Page) => page.getByRole("navigation", { name: "Main Navigation" });

const boundary = (type: string) => {
  const event = compiledTimeline.events.find((entry) => entry.type === type);
  if (!event) throw new Error(`Missing canonical ${type} boundary`);
  return event.sequence;
};

test("reloading on an unlocked tab persists active tab via ?tab= query string", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(`${pagesPath}?tab=skills`);
  await expect(navigation(page).getByRole("button", { name: "SKILLS", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?tab=skills$/);

  await navigation(page).getByRole("button", { name: "MAGIC", exact: true }).click();
  await expect(navigation(page).getByRole("button", { name: "MAGIC", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?tab=magic$/);

  await page.reload();
  await expect(navigation(page).getByRole("button", { name: "MAGIC", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?tab=magic$/);

  // Returning to default CRAWLER tab omits ?tab= so the root URL stays clean
  await navigation(page).getByRole("button", { name: "CRAWLER", exact: true }).click();
  await expect(navigation(page).getByRole("button", { name: "CRAWLER", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/$/);
  expect(pageErrors).toEqual([]);
});

test("browser Back and Forward navigate between previously visited tabs", async ({ page }) => {
  await page.goto(pagesPath);
  await expect(navigation(page).getByRole("button", { name: "CRAWLER", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await navigation(page).getByRole("button", { name: "SKILLS", exact: true }).click();
  await expect(navigation(page).getByRole("button", { name: "SKILLS", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?tab=skills$/);

  await navigation(page).getByRole("button", { name: "MAGIC", exact: true }).click();
  await expect(navigation(page).getByRole("button", { name: "MAGIC", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?tab=magic$/);

  await page.goBack();
  await expect(navigation(page).getByRole("button", { name: "SKILLS", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?tab=skills$/);

  await page.goBack();
  await expect(navigation(page).getByRole("button", { name: "CRAWLER", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/$/);

  await page.goForward();
  await expect(navigation(page).getByRole("button", { name: "SKILLS", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?tab=skills$/);

  await page.goForward();
  await expect(navigation(page).getByRole("button", { name: "MAGIC", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?tab=magic$/);
});

test("invalid ?tab= value falls back cleanly to CRAWLER without errors", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(`${pagesPath}?tab=nonexistent`);
  await expect(navigation(page).getByRole("button", { name: "CRAWLER", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/$/);
  expect(pageErrors).toEqual([]);
});

test("existing ?hud= query parameter is preserved across tab switches and invalid fallback", async ({ page }) => {
  await page.goto(`${pagesPath}?hud=tactical&tab=nonexistent`);
  await expect(navigation(page).getByRole("button", { name: "CRAWLER", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?hud=tactical$/);

  await navigation(page).getByRole("button", { name: "SKILLS", exact: true }).click();
  await expect(navigation(page).getByRole("button", { name: "SKILLS", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?hud=tactical&tab=skills$/);

  await navigation(page).getByRole("button", { name: "CRAWLER", exact: true }).click();
  await expect(navigation(page).getByRole("button", { name: "CRAWLER", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?hud=tactical$/);
});

test("scrubbing backward before a canon-gated tab preserves ?tab=, shows locked placeholder, and recovers on scrub forward or jump", async ({ page }) => {
  await page.goto(`${pagesPath}?hud=tactical`);
  const partyTab = navigation(page).getByRole("button", { name: "PARTY", exact: true });
  await partyTab.click();
  await expect(partyTab).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?hud=tactical&tab=party$/);

  const historyLengthBeforeScrub = await page.evaluate(() => window.history.length);

  await enterReplayByScrubbing(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  const partySequence = boundary("PartyFormed");
  await slider.fill(String(partySequence - 1));

  // Stays on PARTY with ?tab=party preserved and renders the in-tab locked placeholder
  await expect(partyTab).toHaveAttribute("aria-pressed", "true");
  await expect(partyTab).toHaveAttribute("data-locked", "true");
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?hud=tactical&tab=party$/);
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");

  const placeholder = page.getByTestId("locked-tab-placeholder");
  await expect(placeholder).toBeVisible();
  await expect(placeholder).toHaveAttribute("data-locked-view", "party");
  await expect(placeholder.getByRole("heading", { level: 1, name: "PARTY" })).toBeVisible();
  await expect(page.locator("main h1")).toHaveCount(1);

  const historyLengthAfterScrub = await page.evaluate(() => window.history.length);
  expect(historyLengthAfterScrub).toBe(historyLengthBeforeScrub);

  // Clicking JUMP TO UNLOCK restores the live PARTY view in place
  await placeholder.getByRole("button", { name: `JUMP TO UNLOCK (SEQ #${partySequence})` }).click();
  await expect(placeholder).toHaveCount(0);
  await expect(partyTab).toHaveAttribute("aria-pressed", "true");
  await expect(partyTab).not.toHaveAttribute("data-locked", "true");
  await expect(slider).toHaveValue(String(partySequence));
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?hud=tactical&tab=party$/);

  // Scrubbing backward again and clicking VIEW CRAWLER switches cleanly to CRAWLER while preserving ?hud=tactical
  await slider.fill(String(partySequence - 1));
  await expect(placeholder).toBeVisible();
  await placeholder.getByRole("button", { name: "VIEW CRAWLER", exact: true }).click();
  await expect(navigation(page).getByRole("button", { name: "CRAWLER", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(partyTab).toHaveCount(0);
  await expect(page).toHaveURL(/\/crawler-command-interface\/\?hud=tactical$/);
});
