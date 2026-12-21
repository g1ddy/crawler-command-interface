import { expect, test, type Page } from "@playwright/test";
import { compiledTimeline } from "../../app/domain/fixtures/compiled-timeline.ts";
import { enterReplayByScrubbing } from "../helpers/replay";

const navigation = (page: Page) => page.getByRole("navigation", { name: "Main Navigation" });

function sequenceOf(eventId: string): number {
  const event = compiledTimeline.events.find((entry) => entry.id === eventId);
  if (!event) throw new Error(`Missing canonical event ${eventId}`);
  return event.sequence;
}

test.beforeEach(async ({ page }) => {
  await page.goto("/crawler-command-interface/");
});

test("MAGIC enters at first spell grant, respects replay boundaries, and falls back safely on backward scrub", async ({ page }) => {
  await enterReplayByScrubbing(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  const maxSeq = await slider.getAttribute("max");
  const magicTab = navigation(page).getByRole("button", { name: "MAGIC", exact: true });

  const firstSpellSeq = sequenceOf("evt-f1-basic-healing-spell");
  const secondSpellSeq = sequenceOf("evt-f1-puddle-jumper-granted");

  // Before first spell: MAGIC destination is absent
  await slider.fill(String(firstSpellSeq - 1));
  await expect(magicTab).toHaveCount(0);

  // At first spell (Basic healing spell, Carl): MAGIC appears with only Carl's spell
  await slider.fill(String(firstSpellSeq));
  await expect(magicTab).toBeVisible();
  await magicTab.click();
  await expect(magicTab).toHaveAttribute("aria-pressed", "true");

  const magicRegion = page.getByRole("region", { name: "Acquired spells" });
  await expect(magicRegion.getByRole("heading", { level: 1, name: "MAGIC" })).toBeVisible();
  await expect(magicRegion).toContainText("Basic healing spell");
  await expect(magicRegion).toContainText("CARL");
  await expect(magicRegion).toContainText("Crawler Menu");
  await expect(magicRegion).toContainText("Magic menu tutorial");
  await expect(magicRegion).not.toContainText("Puddle Jumper");
  await expect(magicRegion).not.toContainText("Wisp Armor");

  // Advance to second spell (Puddle Jumper, Donut): both owners visible by default
  await slider.fill(String(secondSpellSeq));
  await expect(magicRegion).toContainText("Basic healing spell");
  await expect(magicRegion).toContainText("Puddle Jumper");
  await expect(magicRegion).toContainText("DONUT");
  await expect(magicRegion).toContainText("Loot Box");
  await expect(magicRegion).toContainText("Post-Juicer loot boxes");

  // Scrub backward before first spell while on MAGIC: falls back to CRAWLER without losing replay
  await slider.fill(String(firstSpellSeq - 1));
  await expect(magicTab).toHaveCount(0);
  await expect(navigation(page).getByRole("button", { name: "CRAWLER", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(slider).toHaveValue(String(firstSpellSeq - 1));
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");

  // Return to Live: all 6 authored spells appear, owner filtering works, and view is strictly read-only
  if (maxSeq) await slider.fill(maxSeq);
  await expect(magicTab).toBeVisible();
  await magicTab.click();

  for (const spellName of [
    "Basic healing spell",
    "Puddle Jumper",
    "Protective Shell",
    "Second Chance",
    "Clockwork Triplicate",
    "Wisp Armor",
  ]) {
    await expect(magicRegion).toContainText(spellName);
  }

  // Owner filter works without hiding either owner by default
  await magicRegion.getByRole("button", { name: "CARL (3)" }).click();
  await expect(magicRegion).toContainText("Wisp Armor");
  await expect(magicRegion).not.toContainText("Puddle Jumper");

  await magicRegion.getByRole("button", { name: "DONUT (3)" }).click();
  await expect(magicRegion).toContainText("Puddle Jumper");
  await expect(magicRegion).not.toContainText("Wisp Armor");

  await magicRegion.getByRole("button", { name: "ALL (6)" }).click();
  await expect(magicRegion).toContainText("Wisp Armor");
  await expect(magicRegion).toContainText("Puddle Jumper");

  // Strictly read-only: no cast/equip/upgrade controls and no research-only mechanics
  await expect(magicRegion.getByRole("button", { name: /cast|equip|upgrade|hotlist/i })).toHaveCount(0);
  await expect(magicRegion).not.toContainText(/75%|psionic|mind-control/i);
});
