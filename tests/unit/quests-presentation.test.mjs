import assert from "node:assert/strict";
import test from "node:test";
import { deriveQuestsPresentation } from "../../src/features/quests/public.ts";

const sampleQuests = [
  {
    questId: "q-active",
    title: "Descend to Floor 2",
    urgency: "HIGH",
    goals: ["Find stairwell"],
    rewards: "Loot box",
    status: "active",
  },
  {
    questId: "q-done",
    title: "Open Tutorial Chest",
    urgency: "LOW",
    goals: ["Open chest"],
    rewards: "Potion",
    status: "completed",
  },
  {
    questId: "q-fail",
    title: "Save Neighbor",
    urgency: "HIGH",
    goals: ["Reach door"],
    rewards: "None",
    status: "failed",
  },
  {
    questId: "q-unknown",
    title: "Unresolved Directive",
    urgency: "UNKNOWN",
    goals: ["Investigate"],
    rewards: "TBD",
  },
];

test("deriveQuestsPresentation partitions quests by status and assigns semantic tones", () => {
  const result = deriveQuestsPresentation({ quests: sampleQuests, filter: "ACTIVE" });

  assert.equal(result.activeQuests.length, 1);
  assert.equal(result.activeQuests[0].tone, "info");
  assert.equal(result.activeQuests[0].statusLabel, "ACTIVE");

  assert.equal(result.completedQuests.length, 1);
  assert.equal(result.completedQuests[0].tone, "positive");

  assert.equal(result.failedQuests.length, 1);
  assert.equal(result.failedQuests[0].tone, "danger");

  assert.equal(result.unknownQuests.length, 1);
  assert.equal(result.unknownQuests[0].tone, "muted");
  assert.equal(result.hasUnknownQuests, true);
  assert.equal(result.tabs.find((t) => t.id === "UNKNOWN")?.visible, true);
  assert.deepEqual(result.displayedQuests.map((q) => q.questId), ["q-active"]);
});

test("deriveQuestsPresentation falls back from UNKNOWN filter to ACTIVE when no unknown quests exist", () => {
  const knownOnly = sampleQuests.filter((q) => q.status !== undefined);
  const result = deriveQuestsPresentation({ quests: knownOnly, filter: "UNKNOWN" });

  assert.equal(result.hasUnknownQuests, false);
  assert.equal(result.effectiveFilter, "ACTIVE");
  assert.equal(result.tabs.find((t) => t.id === "UNKNOWN")?.visible, false);
  assert.deepEqual(result.displayedQuests.map((q) => q.questId), ["q-active"]);
});

test("deriveQuestsPresentation returns empty messages for empty partitions", () => {
  assert.equal(deriveQuestsPresentation({ quests: [], filter: "ACTIVE" }).emptyMessage, "No active quests.");
  assert.equal(deriveQuestsPresentation({ quests: [], filter: "COMPLETED" }).emptyMessage, "No completed quests.");
  assert.equal(deriveQuestsPresentation({ quests: [], filter: "FAILED" }).emptyMessage, "No failed quests.");
  assert.equal(
    deriveQuestsPresentation({ quests: [sampleQuests[3]], filter: "UNKNOWN" }).displayedQuests.length,
    1,
  );
});
