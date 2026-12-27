import fs from "node:fs";
import { expect, test } from "@playwright/test";
import { openReplayContext, enterReplayByScrubbing } from "../helpers/replay";

const compiledTimeline = JSON.parse(
  fs.readFileSync(new URL("../../data/compiled-timeline.json", import.meta.url), "utf8")
);

const pagesPath = "/crawler-command-interface/";

for (const query of ["", "?hud=unsupported", "?hud=tactical", "?hud=authority", "?hud=theater"]) {
  test(`production HUD renders cleanly for ${query || "the default URL"}`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.goto(`${pagesPath}${query}`);
    await expect(page.locator("[data-hud-presentation]")).toHaveCount(0);
    await expect(page.locator('[data-hud-composition="persistent"]')).toBeVisible();
    await expect(page.locator('[data-hud-renderer="persistent"]')).toHaveCount(1);
    await expect(page.locator(".system-hud")).toHaveCount(0);
    expect(pageErrors).toEqual([]);
  });
}

test("global replay scrubber operates cleanly across responsive widths", async ({ page }) => {
  const widths = [320, 390, 760, 1024, 1440];

  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(pagesPath);

    await enterReplayByScrubbing(page);
    const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
    await slider.fill("10");

    const dock = page.getByRole("complementary", { name: "Replay controls" });
    await expect(dock).toBeVisible();
    await expect(slider).toBeVisible();

    await slider.fill("20");
    await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");

    // Scrubbing to max sequence enters Live mode
    const maxSeq = await slider.getAttribute("max");
    if (maxSeq) await slider.fill(maxSeq);
    await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "true");

    // Verify page has no horizontal overflow
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

test("layout integration: Live mode has compact scrubber, scrubbing enters Replay", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(pagesPath);

  const dock = page.getByRole("complementary", { name: "Replay controls" });
  await expect(dock).toBeVisible();

  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await expect(slider).toBeVisible();

  // Enter Replay by scrubbing slider to sequence 50
  await enterReplayByScrubbing(page);
  await slider.fill("50");
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");

  // Feature area remains independently scrollable and its last interactive control is reachable
  const featureArea = page.locator("#crawler-workspace");
  await expect(featureArea).toBeVisible();

  // Navigate to CRAWLER STATS and scroll to bottom
  const statsBtn = page.getByRole("button", { name: "STATS", exact: true });
  await statsBtn.click();

  // Scroll to bottom of feature area and verify last control is visible & clickable
  const allocateBtn = page
    .getByRole("button", { name: "Allocate attribute point to Charisma" })
    .or(page.getByRole("button", { name: "Allocate attribute point to Strength" }))
    .first();
  await allocateBtn.scrollIntoViewIfNeeded();
  await expect(allocateBtn).toBeVisible();

  // Resizing viewport maintains selected sequence
  await page.setViewportSize({ width: 1024, height: 800 });
  await expect(slider).toHaveValue("50");

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(slider).toHaveValue("50");
});

test("editing import JSON clears stale validation feedback", async ({ page }) => {
  await page.goto(pagesPath);
  await page.getByRole("button", { name: "Open data tools" }).click();

  const jsonInput = page.getByPlaceholder("Paste crawler-timeline document JSON here to import...");
  await jsonInput.fill("{");
  await page.getByRole("button", { name: "IMPORT TIMELINE ENVELOPE" }).click();
  await expect(page.getByText("VALIDATION FAILED:")).toBeVisible();

  await jsonInput.fill("{}");
  await expect(page.getByText("VALIDATION FAILED:")).toHaveCount(0);
});

test("System Tools modal consumes token-backed styles and enforces 44px minimum touch targets", async ({ page }) => {
  await page.goto(pagesPath);
  await page.getByRole("button", { name: "Open data tools" }).click();

  const modalCard = page.locator('div[class*="modalContent"]').first();
  await expect(modalCard).toBeVisible();

  // Verify background and border resolve directly from Tactile Precision HUD design tokens
  const styling = await modalCard.evaluate((el) => {
    const cs = getComputedStyle(el);
    const probe = document.createElement("div");
    probe.style.backgroundColor = "var(--dialog-bg)";
    probe.style.borderColor = "var(--dialog-border)";
    probe.style.borderStyle = "solid";
    probe.style.borderWidth = "1px";
    document.body.appendChild(probe);
    const expected = getComputedStyle(probe);
    const result = {
      bg: cs.backgroundColor,
      border: cs.borderColor,
      expectedBg: expected.backgroundColor,
      expectedBorder: expected.borderColor,
      borderWidth: parseFloat(cs.borderWidth),
    };
    probe.remove();
    return result;
  });

  expect(styling.bg).not.toBe("rgba(0, 0, 0, 0)");
  expect(styling.bg).toBe(styling.expectedBg);
  expect(styling.borderWidth).toBeGreaterThanOrEqual(1);
  expect(styling.border).toBe(styling.expectedBorder);

  // Verify retired presentation selector is absent
  await expect(page.getByRole("group", { name: "Presentation choices" })).toHaveCount(0);

  // Verify touch target heights on action buttons are at least 44px
  const downloadBtn = page.getByRole("button", { name: "DOWNLOAD TIMELINE JSON" });
  const downloadBox = await downloadBtn.boundingBox();
  expect(downloadBox?.height).toBeGreaterThanOrEqual(44);

  const importBtn = page.getByRole("button", { name: "IMPORT TIMELINE ENVELOPE" });
  const importBox = await importBtn.boundingBox();
  expect(importBox?.height).toBeGreaterThanOrEqual(44);
});

test("mobile timeline utility panel opens, navigates floors, and closes cleanly", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(pagesPath);

  await enterReplayByScrubbing(page);
  await openReplayContext(page);

  const panel = page.getByRole("region", { name: "Timeline navigation panel" });
  await expect(panel).toBeVisible();

  const floorSelect = page.getByRole("combobox", { name: "Select floor context" });
  await expect(floorSelect).toBeVisible();
  await floorSelect.selectOption("1");

  await page.getByRole("button", { name: "Close timeline controls" }).click();
  await expect(panel).not.toBeVisible();

  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await expect(slider).toBeVisible();
});

test("narrow 360px viewport renders Crawler, Skills, Pet, and Party views without page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(pagesPath);

  const persistentHud = page.locator('[data-hud-composition="persistent"]');
  await expect(persistentHud).toBeVisible();
  await expect(persistentHud).toContainText("FLOOR 3");

  // Verify CRAWLER view begins with player attributes and progression
  await expect(page.getByText("PLAYER ATTRIBUTES")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  const nav = page.getByRole("navigation", { name: "Main Navigation" });

  // Navigate to SKILLS
  await nav.getByRole("button", { name: "SKILLS", exact: true }).click();
  await expect(page.getByRole("heading", { name: "SKILLS", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // Scrub to bonded pet sequence derived from the compiled timeline
  const petBondedSeq = compiledTimeline.events.find((event: { type: string }) => event.type === "PetBonded")?.sequence;
  expect(typeof petBondedSeq).toBe("number");
  await enterReplayByScrubbing(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await slider.fill(String(petBondedSeq));
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");

  // PET tab is available -> navigate to PET
  const petNavBtn = nav.getByRole("button", { name: "PET", exact: true });
  await expect(petNavBtn).toBeVisible();
  await petNavBtn.click();
  await expect(page.getByText("PET & DUNGEON FAMILIARS")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // Navigate to PARTY
  await nav.getByRole("button", { name: "PARTY", exact: true }).click();
  await expect(page.getByRole("heading", { name: "PARTY", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("countdown presentation is compact, source-backed, and inspectable on the production HUD without persistent verbose filler", async ({ page }) => {
  const floor1Seq = compiledTimeline.countdowns
    .find((countdown: { id: string }) => countdown.id === "countdown-floor-1-collapse")
    ?.references[0]?.sequence;

  expect(typeof floor1Seq).toBe("number");

  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(pagesPath);

  await enterReplayByScrubbing(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });

  const setSliderValue = async (seq: number) => {
    await slider.evaluate((el, val) => {
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
      nativeSetter?.call(el, val);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }, String(seq));
  };

  // --- A. Established Countdown ---
  await setSliderValue(floor1Seq);

  const hudRenderer = page.locator('[data-hud-renderer="persistent"]');
  await expect(hudRenderer).toBeVisible();

  // Verify expected formatted time (sequence 1 = 5d 0h left)
  await expect(hudRenderer).toContainText("5d 0h left");

  // Verify verbose status labels and filler text are absent
  await expect(hudRenderer).not.toContainText(/Collapse time unavailable/i);
  await expect(hudRenderer).not.toContainText(/NO SOURCED COUNTDOWN/i);
  await expect(hudRenderer).not.toContainText(/EXACT TIME/i);
  await expect(hudRenderer).not.toContainText(/· STATED/i);
  await expect(hudRenderer).not.toContainText(/· ESTIMATED/i);
  await expect(hudRenderer).not.toContainText(/Observed/i);
  await expect(hudRenderer).not.toContainText(/Estimated/i);
  await expect(hudRenderer).not.toContainText(/Last known/i);
  await expect(hudRenderer).not.toContainText(/lifecycle status/i);

  // Locate accessible evidence inspection control
  const evidenceBtn = page.getByRole("button", { name: /Inspect collapse clock evidence/i });
  await expect(evidenceBtn).toBeVisible();

  // Verify visible content is strictly the exact marker "●" for current/stated sequence 1
  const markerText = await evidenceBtn.innerText();
  expect(markerText.trim()).toBe("●");

  // Verify no document horizontal overflow
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // Click evidence control and verify modal
  await evidenceBtn.click();
  await expect(page.getByText("COUNTDOWN ESTIMATE & PROVENANCE")).toBeVisible();

  // Close modal and verify it closes cleanly
  await page.getByRole("button", { name: "CLOSE", exact: true }).click();
  await expect(page.getByText("COUNTDOWN ESTIMATE & PROVENANCE")).not.toBeVisible();

  // --- B. Floor 3 sourced collapse countdown ---
  // Floor 3 now has sourced collapse countdown anchors starting at evt-f3-entered (8d 0h left)
  const floor3EnteredSeq = compiledTimeline.events.find(
    (e: { id: string }) => e.id === "evt-f3-entered",
  ).sequence;
  await setSliderValue(floor3EnteredSeq);
  await expect(hudRenderer).toContainText("8d 0h left");
  await expect(hudRenderer).not.toContainText(/Collapse time unavailable/i);
  await expect(hudRenderer).not.toContainText(/NO SOURCED COUNTDOWN/i);
  await expect(hudRenderer).not.toContainText(/EXACT TIME/i);
  await expect(page.getByRole("button", { name: /Inspect collapse clock evidence/i })).toBeVisible();

  // --- C. Replay sequence correctness ---
  // Return to established sequence and verify value returns
  await setSliderValue(floor1Seq);
  await expect(hudRenderer).toContainText("5d 0h left");
  await expect(page.getByRole("button", { name: /Inspect collapse clock evidence/i })).toBeVisible();

  // --- D. Deterministic Regression: stated -> estimated -> stated formatting preservation ---
  const floor1Refs: Array<{ sequence: number }> = compiledTimeline.countdowns.find(
    (c: { id: string }) => c.id === "countdown-floor-1-collapse",
  ).references;
  const gapIndex = floor1Refs.findIndex(
    (ref, idx) => idx < floor1Refs.length - 1 && floor1Refs[idx + 1].sequence - ref.sequence > 1,
  );
  expect(gapIndex).toBeGreaterThanOrEqual(0);
  const statedSeqA = floor1Refs[gapIndex].sequence;
  const estimatedSeq = statedSeqA + 1;
  const statedSeqB = floor1Refs[gapIndex + 1].sequence;

  // At statedSeqA, there is an exact stated reference
  await setSliderValue(statedSeqA);
  await expect(hudRenderer).toContainText(/left/);
  await expect(hudRenderer).not.toContainText("~");
  const statedEvidenceBtnA = page.getByRole("button", { name: /Inspect collapse clock evidence/i });
  await expect(statedEvidenceBtnA).toBeVisible();
  expect((await statedEvidenceBtnA.innerText()).trim()).toBe("●");

  // At estimatedSeq, the state is estimated (interpolated between statedSeqA and statedSeqB)
  await setSliderValue(estimatedSeq);
  await expect(hudRenderer).toContainText(/left/);
  // The format string MUST NOT contain the '~' prefix, proving the presentation text doesn't jump
  await expect(hudRenderer).not.toContainText("~");
  const estimatedEvidenceBtn = page.getByRole("button", { name: /Inspect collapse clock evidence/i });
  await expect(estimatedEvidenceBtn).toBeVisible();
  // But the evidence marker must still display the ≈ indicating its estimation status
  expect((await estimatedEvidenceBtn.innerText()).trim()).toBe("≈");

  // At statedSeqB, there is another exact stated reference
  await setSliderValue(statedSeqB);
  await expect(hudRenderer).toContainText(/left/);
  await expect(hudRenderer).not.toContainText("~");
  const statedEvidenceBtnB = page.getByRole("button", { name: /Inspect collapse clock evidence/i });
  await expect(statedEvidenceBtnB).toBeVisible();
  expect((await statedEvidenceBtnB.innerText()).trim()).toBe("●");
});

test("production HUD validates mutation gating during replay while preserving stat inspection", async ({ page }) => {
  // Seed scenario with causal + observed available points before navigation
  await page.addInitScript((timelineDoc) => {
    try {
      const doc = JSON.parse(JSON.stringify(timelineDoc));
      doc.timeline.id = "tl-e2e-mutation-gating";
      doc.initialState = doc.initialState || {};
      doc.initialState.crawler = doc.initialState.crawler || {};
      doc.initialState.crawler.availableAttributePoints = 3;
      if (!doc.observations) doc.observations = [];
      const maxSeq = doc.events?.at(-1)?.sequence ?? 182;
      doc.observations.push({
        id: "obs-e2e-points",
        kind: "crawler-attributes",
        sequence: maxSeq,
        availableAttributePoints: 3,
        evidence: [{ sourceId: doc.sources?.[0]?.id || "src-book-1", confidence: "confirmed" }],
      });
      localStorage.setItem("crawler_timeline_doc_v2", JSON.stringify(doc));
    } catch (e) {
      console.error(e);
    }
  }, compiledTimeline);

  await page.goto(pagesPath);

  // 1. Live mode with available points: allocate button must be enabled
  const allocateBtn = page.getByRole("button", { name: "Allocate attribute point to Strength" });
  await expect(allocateBtn).toBeEnabled();

  // 2. Scrub into Replay mode
  await enterReplayByScrubbing(page);
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await slider.fill("130");
  await expect(page.getByTestId("replay-status-badge")).toHaveAttribute("data-live", "false");

  // 3. Replay mode gating: allocate button must transition to disabled
  await expect(allocateBtn).toBeDisabled();

  // Stat inspection remains active
  const strengthBtn = page.getByRole("button", { name: /^Strength\b/ });
  await strengthBtn.click();
  await expect(page.getByRole("heading", { name: /WHY THIS VALUE\? · STRENGTH/i })).toBeVisible();
  await page.getByRole("button", { name: "CLOSE INSPECTOR" }).click();
});

test("persistent masthead hierarchy enforces exact 2-row responsibilities", async ({ page }) => {
  await page.goto(pagesPath);

  const persistentHud = page.locator('[data-hud-composition="persistent"]');
  await expect(persistentHud).toBeVisible();

  // Masthead has Row 1 (Floor title on left, notification bell on right) and Row 2 (Countdown on left, Level on right)
  await expect(persistentHud).toContainText("FLOOR 3");
  await expect(persistentHud).toContainText("LVL 27");

  // Masthead must NOT contain Audience telemetry or Live/historical status badge
  await expect(persistentHud).not.toContainText("212,000,000,000");
  await expect(persistentHud).not.toContainText("AUDIENCE");
  await expect(persistentHud).not.toContainText("LIVE ●");
  await expect(persistentHud).not.toContainText("HISTORICAL ●");

  // At sequence 18, currentSequenceNotificationCount is 1 -> notice count visible
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await enterReplayByScrubbing(page);
  await slider.fill("18");
  await expect(persistentHud.getByTestId("notification-count-badge")).toBeVisible();
  await expect(persistentHud.getByTestId("notification-count-badge")).toHaveText("1");

  // Verify historical selection at sequence 1 shows historical floor context and no notice count
  await slider.fill("1");
  await expect(persistentHud).toContainText("FLOOR 1");
  await expect(persistentHud).toContainText("LVL —");
  await expect(persistentHud.getByTestId("notification-count-badge")).toHaveCount(0);

  // Verify document-level horizontal overflow is false
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("deliberately long floor title truncates without pushing notification attention off-screen or causing document overflow", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });

  const longFloorTitle =
    "EXTREMELY LONG OVERLOOK CITY SECTOR 99 UNDERGROUND COMPLEX BOUNDARY AREA";

  await page.addInitScript(({ timelineDoc, title }) => {
    try {
      const doc = JSON.parse(JSON.stringify(timelineDoc));
      doc.timeline.id = "tl-e2e-long-floor-title";
      if (doc.floors && doc.floors.length > 0) {
        doc.floors[0].title = title;
      }
      localStorage.setItem("crawler_timeline_doc_v2", JSON.stringify(doc));
    } catch (e) {
      console.error(e);
    }
  }, { timelineDoc: compiledTimeline, title: longFloorTitle });

  await page.goto(pagesPath);

  // Scrub to sequence 18 where a notification delivery is present
  const slider = page.getByRole("slider", { name: "Selected timeline sequence" });
  await enterReplayByScrubbing(page);
  await slider.fill("18");

  const persistentHud = page.locator('[data-hud-composition="persistent"]');
  await expect(persistentHud).toBeVisible();
  await expect(persistentHud).toContainText(longFloorTitle);

  // Row 1: Bell button with count badge remains visible on right
  const bell = persistentHud.getByTestId("notification-bell");
  await expect(bell).toBeVisible();
  await expect(persistentHud.getByTestId("notification-count-badge")).toHaveText("1");

  // Row 2 remains intact: Level on right
  await expect(persistentHud).toContainText("LVL —");

  // Document has no horizontal overflow
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
