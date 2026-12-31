import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import { projectState } from "../../app/domain/projection/index.ts";
import { projectObservations } from "../../app/domain/observations.ts";
import { loadRawFloorDocument } from "../../app/domain/raw-loader.ts";
import { validateCrawlerTimeline, validateRawCrawlerFloor } from "../../app/domain/validation.ts";
import { evaluateCanonCapabilities } from "../../src/application/capabilities.ts";
import { deriveQuestsPresentation } from "../../src/features/quests/public.ts";

const compiledTimeline = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), "data/compiled-timeline.json"), "utf8"),
);

function findEventById(id) {
  const event = compiledTimeline.events.find((entry) => entry.id === id);
  assert.ok(event, `Expected compiled timeline to contain event "${id}"`);
  return event;
}

function projectAt(sequence) {
  return projectState(compiledTimeline, sequence);
}

function getQuest(state, questId) {
  return state.quests.find((quest) => quest.questId === questId);
}

test("raw Floor 3 document and compiled timeline validate cleanly with quest outcomes", () => {
  const rawFloor3 = loadRawFloorDocument("floor-3");
  const rawValidation = validateRawCrawlerFloor(rawFloor3);
  assert.equal(rawValidation.valid, true, `Raw Floor 3 errors: ${rawValidation.errors.join("; ")}`);

  const timelineValidation = validateCrawlerTimeline(compiledTimeline);
  assert.equal(
    timelineValidation.valid,
    true,
    `Compiled timeline errors: ${timelineValidation.errors.join("; ")}`,
  );

  const foolsCompletedRaw = rawFloor3.events.find(
    (event) => event.id === "evt-f3-fools-who-broke-the-glass-completed",
  );
  assert.ok(foolsCompletedRaw, "Expected raw evt-f3-fools-who-broke-the-glass-completed");
  assert.equal(foolsCompletedRaw.causationId, "evt-f3-doomsday-scenario-created");
});

test("The Show Must Go On preserves active -> completed transitions and backward boundary", () => {
  const start = findEventById("evt-f3-show-must-go-on-triggered");
  const complete = findEventById("evt-f3-show-must-go-on-completed");

  assert.equal(getQuest(projectAt(start.sequence - 1), "quest-show-must-go-on"), undefined);

  const atStart = getQuest(projectAt(start.sequence), "quest-show-must-go-on");
  assert.equal(atStart?.status, "active");

  const beforeComplete = getQuest(projectAt(complete.sequence - 1), "quest-show-must-go-on");
  assert.equal(beforeComplete?.status, "active");

  const atCompleteState = projectAt(complete.sequence);
  const matching = atCompleteState.quests.filter((q) => q.questId === "quest-show-must-go-on");
  assert.equal(matching.length, 1);
  assert.equal(matching[0].status, "completed");
});

test("Sex Workers Who Fell from the Heavens stays active after Quill blast and completes at Ch. 24", () => {
  const start = findEventById("evt-f3-sex-workers-quest-triggered");
  const quillBlast = findEventById("evt-f3-magistrate-office-destroyed");
  const complete = findEventById("evt-f3-sex-workers-quest-completed");
  const foolsStart = findEventById("evt-f3-fools-who-broke-the-glass");

  assert.ok(start.sequence < quillBlast.sequence);
  assert.ok(quillBlast.sequence < complete.sequence);
  assert.ok(complete.sequence < foolsStart.sequence);

  assert.equal(getQuest(projectAt(start.sequence - 1), "quest-sex-workers-from-heavens"), undefined);
  assert.equal(
    getQuest(projectAt(start.sequence), "quest-sex-workers-from-heavens")?.status,
    "active",
  );

  // Regression guard: killing Miss Quill triggers CockBlock for another crawler's quest;
  // Carl and Donut's Sex Workers quest remains open until Remex finishes his story.
  assert.equal(
    getQuest(projectAt(quillBlast.sequence), "quest-sex-workers-from-heavens")?.status,
    "active",
  );
  assert.equal(
    getQuest(projectAt(complete.sequence - 1), "quest-sex-workers-from-heavens")?.status,
    "active",
  );

  const atCompleteState = projectAt(complete.sequence);
  const matching = atCompleteState.quests.filter(
    (q) => q.questId === "quest-sex-workers-from-heavens",
  );
  assert.equal(matching.length, 1);
  assert.equal(matching[0].status, "completed");
});

test("Fools Who Broke the Glass stays active across Doomsday creation and completes at Ch. 26", () => {
  const start = findEventById("evt-f3-fools-who-broke-the-glass");
  const doomsday = findEventById("evt-f3-doomsday-scenario-created");
  const complete = findEventById("evt-f3-fools-who-broke-the-glass-completed");
  const bandit = findEventById("evt-f3-achievement-bandit");

  assert.ok(start.sequence < doomsday.sequence);
  assert.ok(doomsday.sequence < complete.sequence);
  assert.ok(complete.sequence < bandit.sequence);

  assert.equal(
    getQuest(projectAt(start.sequence - 1), "quest-fools-who-broke-the-glass"),
    undefined,
  );
  assert.equal(
    getQuest(projectAt(start.sequence), "quest-fools-who-broke-the-glass")?.status,
    "active",
  );
  assert.equal(
    getQuest(projectAt(doomsday.sequence), "quest-fools-who-broke-the-glass")?.status,
    "active",
  );
  assert.equal(
    getQuest(projectAt(complete.sequence - 1), "quest-fools-who-broke-the-glass")?.status,
    "active",
  );

  const atCompleteState = projectAt(complete.sequence);
  const matching = atCompleteState.quests.filter(
    (q) => q.questId === "quest-fools-who-broke-the-glass",
  );
  assert.equal(matching.length, 1);
  assert.equal(matching[0].status, "completed");
});

test("backward scrubbing restores prior quest states deterministically and never projects HOA/Maestro", () => {
  const maxSeq = compiledTimeline.events.at(-1).sequence;
  const finalState = projectAt(maxSeq);

  for (const event of compiledTimeline.events) {
    const state = projectAt(event.sequence);
    for (const quest of state.quests) {
      assert.doesNotMatch(
        `${quest.questId} ${quest.title}`,
        /\bhoa\b|neighborhood cleansing|maestro/i,
        `Research-only quest leaked into projected state at seq ${event.sequence}: ${quest.questId}`,
      );
    }
  }

  // Verify scrubbing backward from final sequence restores active status before each completion
  const sexWorkersComplete = findEventById("evt-f3-sex-workers-quest-completed");
  const foolsComplete = findEventById("evt-f3-fools-who-broke-the-glass-completed");
  assert.equal(getQuest(finalState, "quest-sex-workers-from-heavens")?.status, "completed");
  assert.equal(getQuest(finalState, "quest-fools-who-broke-the-glass")?.status, "completed");

  assert.equal(
    getQuest(projectAt(foolsComplete.sequence - 1), "quest-fools-who-broke-the-glass")?.status,
    "active",
  );
  assert.equal(
    getQuest(projectAt(sexWorkersComplete.sequence - 1), "quest-sex-workers-from-heavens")?.status,
    "active",
  );
});

test("active-only quest filter excludes completed Floor 3 quests and capability nav tracks projected quests", () => {
  const firstQuest = findEventById("evt-f3-show-must-go-on-triggered");
  const floor3End = compiledTimeline.floors.find((f) => f.ordinal === 3).endSequence;

  const beforeFirstSeq = firstQuest.sequence - 1;
  const beforeFirstState = projectAt(beforeFirstSeq);
  const beforeFirstCaps = evaluateCanonCapabilities({
    state: beforeFirstState,
    observations: projectObservations(compiledTimeline, beforeFirstSeq),
    events: compiledTimeline.events,
    sequence: beforeFirstSeq,
  });
  assert.equal(beforeFirstCaps.quests, false);

  const finalState = projectAt(floor3End);
  const finalCaps = evaluateCanonCapabilities({
    state: finalState,
    observations: projectObservations(compiledTimeline, floor3End),
    events: compiledTimeline.events,
    sequence: floor3End,
  });
  assert.equal(finalCaps.quests, true);

  const activeView = deriveQuestsPresentation({ quests: finalState.quests, filter: "ACTIVE" });
  assert.equal(activeView.activeQuests.length, 0);
  assert.equal(activeView.displayedQuests.length, 0);
  assert.equal(activeView.completedQuests.length, 3);

  const completedView = deriveQuestsPresentation({
    quests: finalState.quests,
    filter: "COMPLETED",
  });
  assert.deepEqual(
    completedView.displayedQuests.map((q) => q.questId),
    [
      "quest-show-must-go-on",
      "quest-sex-workers-from-heavens",
      "quest-fools-who-broke-the-glass",
    ],
  );
});
