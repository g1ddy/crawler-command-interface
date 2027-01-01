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

test("MAGIC enters at first spell grant, defaults to CARL with party switcher and Spell Inspector, and falls back safely on backward scrub", async ({ page }) => {
  await enterReplayByScrubbing(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  const maxSeq = await slider.getAttribute("max");
  const magicTab = navigation(page).getByRole("button", { name: "MAGIC", exact: true });

  const firstSpellSeq = sequenceOf("evt-f1-basic-healing-spell");
  const secondSpellSeq = sequenceOf("evt-f1-puddle-jumper-granted");

  // Before first spell: MAGIC destination is absent
  await slider.fill(String(firstSpellSeq - 1));
  await expect(magicTab).toHaveCount(0);

  // At first spell (Basic healing spell, Carl): MAGIC appears with Carl's spell + Spell Inspector
  await slider.fill(String(firstSpellSeq));
  await expect(magicTab).toBeVisible();
  await magicTab.click();
  await expect(magicTab).toHaveAttribute("aria-pressed", "true");

  const magicRegion = page.getByRole("region", { name: "Acquired spells" });
  await expect(magicRegion.getByRole("heading", { level: 1, name: "MAGIC" })).toBeVisible();
  await expect(magicRegion).toContainText("SPELL LIBRARY");
  await expect(magicRegion).toContainText("SPELL INSPECTOR");
  await expect(magicRegion).toContainText("Basic healing spell");
  await expect(magicRegion).toContainText("CARL");
  await expect(magicRegion).toContainText("Crawler Menu");
  await expect(magicRegion).toContainText("Magic menu tutorial");
  await expect(magicRegion).not.toContainText("Puddle Jumper");
  await expect(magicRegion).not.toContainText("Wisp Armor");

  // Advance to second spell (Puddle Jumper, Donut): CARL stays default, DONUT & ALL tabs expose Donut's spell
  await slider.fill(String(secondSpellSeq));
  await expect(magicRegion.getByRole("button", { name: "CARL (1)" })).toHaveAttribute("aria-pressed", "true");
  await magicRegion.getByRole("button", { name: "DONUT (1)" }).click();
  await expect(magicRegion).toContainText("Puddle Jumper");
  await expect(magicRegion).toContainText("Loot Box");
  await expect(magicRegion).toContainText("Post-Juicer loot boxes");

  // Scrub backward before first spell while on MAGIC: stays on MAGIC with locked placeholder without losing replay
  await slider.fill(String(firstSpellSeq - 1));
  await expect(magicTab).toHaveAttribute("aria-pressed", "true");
  await expect(magicTab).toHaveAttribute("data-locked", "true");
  const placeholder = page.getByTestId("locked-tab-placeholder");
  await expect(placeholder).toBeVisible();
  await expect(placeholder).toContainText(`SEQ #${firstSpellSeq}`);
  await expect(slider).toHaveValue(String(firstSpellSeq - 1));
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");

  // Return to Live: MAGIC populates back in place automatically without re-clicking the tab
  if (maxSeq) await slider.fill(maxSeq);
  await expect(placeholder).toHaveCount(0);
  await expect(magicTab).toHaveAttribute("aria-pressed", "true");
  await expect(magicTab).not.toHaveAttribute("data-locked", "true");

  const filterButtons = magicRegion.getByRole("group", { name: "Filter spells by owner" }).getByRole("button");
  await expect(filterButtons).toHaveText(["CARL (3)", "DONUT (11)", "ALL (14)"]);
  await expect(filterButtons.nth(0)).toHaveAttribute("aria-pressed", "true");

  // Select Wisp Armor in Carl's library and inspect it in Spell Inspector
  await magicRegion.getByRole("button", { name: /Wisp Armor/ }).click();
  await expect(magicRegion.getByRole("heading", { level: 2, name: "Wisp Armor" })).toBeVisible();
  await expect(magicRegion).toContainText("Tome of Wisp Armor");
  await expect(magicRegion).toContainText("Unstated");

  // Switch to ALL to confirm authored Floors 1-7 spells are visible
  await magicRegion.getByRole("button", { name: "ALL (14)" }).click();
  for (const spellName of [
    "Basic healing spell",
    "Puddle Jumper",
    "Protective Shell",
    "Second Chance",
    "Clockwork Triplicate",
    "Wisp Armor",
    "Hole",
    "Astral Paw",
    "Laundry Day",
    "All Eyes on Me",
  ]) {
    await expect(magicRegion).toContainText(spellName);
  }

  // Strictly read-only: no cast/equip/upgrade/hotlist controls and no research-only mechanics
  await expect(magicRegion.getByRole("button", { name: /\b(cast|equip|upgrade|hotlist)\b/i })).toHaveCount(0);
  await expect(magicRegion).not.toContainText(/75%|psionic|mind-control/i);
});

test("SKILLS matches standardized Carl-default Library + Inspector layout without non-canon hotlist buttons", async ({ page }) => {
  await navigation(page).getByRole("button", { name: "SKILLS", exact: true }).click();
  const skillsRegion = page.getByRole("region", { name: "Acquired skills" });
  await expect(skillsRegion.getByRole("heading", { level: 1, name: "SKILLS" })).toBeVisible();
  await expect(skillsRegion).toContainText("SKILL LIBRARY");
  await expect(skillsRegion).toContainText("SKILL INSPECTOR");

  // Carl-default tab order: CARL | DONUT | ALL
  const filterButtons = skillsRegion.getByRole("group", { name: "Filter skills by owner" }).getByRole("button");
  await expect(filterButtons).toHaveText(["CARL (10)", "DONUT (7)", "ALL (17)"]);
  await expect(filterButtons.nth(0)).toHaveAttribute("aria-pressed", "true");
  await expect(skillsRegion).toContainText("Find Trap");
  await expect(skillsRegion).toContainText("Explosives Handling");
  await expect(skillsRegion).not.toContainText("Scutelliphily");

  // Switch to DONUT to view Donut's skills across Floors 1-7
  await skillsRegion.getByRole("button", { name: "DONUT (7)" }).click();
  await expect(skillsRegion).toContainText("Scutelliphily");
  await expect(skillsRegion).toContainText("Spit Poison");

  // Non-canon hotlist slot assignment buttons and empty category sidebar are gone
  await expect(skillsRegion.getByRole("button", { name: /Assign to hotlist slot/i })).toHaveCount(0);
  await expect(skillsRegion).not.toContainText("UNSPECIFIED CATEGORY");

  // Inspector metadata list must fit cleanly inside its parent panel without horizontal overflow
  const hasInspectorOverflow = await skillsRegion.evaluate((el) => {
    const dl = el.querySelector("dl");
    if (!dl) return true;
    const panel = dl.closest("section, article, div");
    return dl.scrollWidth > dl.clientWidth + 1 || (panel ? panel.scrollWidth > panel.clientWidth + 1 : false);
  });
  expect(hasInspectorOverflow).toBe(false);
});
