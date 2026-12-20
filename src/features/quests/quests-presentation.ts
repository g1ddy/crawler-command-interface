import type { Quest } from "../../../app/domain/types.ts";
import type { PresentationTone } from "../../presentation/semantic/public.ts";

export type QuestFilter = "ACTIVE" | "COMPLETED" | "FAILED" | "UNKNOWN";

export type QuestPresentationStatus = "active" | "completed" | "failed" | "unknown";

export interface DerivedQuestCard {
  questId: string;
  title: string;
  urgency: string;
  goals: string[];
  rewards: string;
  status: QuestPresentationStatus;
  statusLabel: string;
  tone: PresentationTone;
}

export interface QuestFilterTab {
  id: QuestFilter;
  label: string;
  count: number;
  visible: boolean;
}

export interface DerivedQuestsPresentation {
  activeQuests: DerivedQuestCard[];
  completedQuests: DerivedQuestCard[];
  failedQuests: DerivedQuestCard[];
  unknownQuests: DerivedQuestCard[];
  hasUnknownQuests: boolean;
  effectiveFilter: QuestFilter;
  tabs: QuestFilterTab[];
  displayedQuests: DerivedQuestCard[];
  emptyMessage: string;
}

const STATUS_TONE_MAP: Record<QuestPresentationStatus, PresentationTone> = {
  completed: "positive",
  failed: "danger",
  active: "info",
  unknown: "muted",
};

const EMPTY_MESSAGES: Record<QuestFilter, string> = {
  ACTIVE: "No active quests.",
  COMPLETED: "No completed quests.",
  FAILED: "No failed quests.",
  UNKNOWN: "No quests with unknown status.",
};

function toDerivedQuestCard(quest: Quest): DerivedQuestCard {
  const status: QuestPresentationStatus = quest.status ?? "unknown";
  return {
    questId: quest.questId,
    title: quest.title,
    urgency: quest.urgency,
    goals: quest.goals,
    rewards: quest.rewards,
    status,
    statusLabel: status.toUpperCase(),
    tone: STATUS_TONE_MAP[status],
  };
}

export function deriveQuestsPresentation({
  quests,
  filter = "ACTIVE",
}: {
  quests: Quest[];
  filter?: QuestFilter;
}): DerivedQuestsPresentation {
  const activeQuests: DerivedQuestCard[] = [];
  const completedQuests: DerivedQuestCard[] = [];
  const failedQuests: DerivedQuestCard[] = [];
  const unknownQuests: DerivedQuestCard[] = [];

  for (const quest of quests) {
    const card = toDerivedQuestCard(quest);
    if (card.status === "active") activeQuests.push(card);
    else if (card.status === "completed") completedQuests.push(card);
    else if (card.status === "failed") failedQuests.push(card);
    else unknownQuests.push(card);
  }

  const hasUnknownQuests = unknownQuests.length > 0;
  // Replay can move past the point where a statusless quest gains a known
  // status. Keep the visible filter valid without synchronously setting state
  // from an effect; if UNKNOWN is unavailable, present ACTIVE as the fallback.
  const effectiveFilter: QuestFilter =
    filter === "UNKNOWN" && !hasUnknownQuests ? "ACTIVE" : filter;

  const displayedQuests =
    effectiveFilter === "ACTIVE"
      ? activeQuests
      : effectiveFilter === "COMPLETED"
        ? completedQuests
        : effectiveFilter === "FAILED"
          ? failedQuests
          : unknownQuests;

  const tabs: QuestFilterTab[] = [
    { id: "ACTIVE", label: `ACTIVE (${activeQuests.length})`, count: activeQuests.length, visible: true },
    { id: "COMPLETED", label: `COMPLETED (${completedQuests.length})`, count: completedQuests.length, visible: true },
    { id: "FAILED", label: `FAILED (${failedQuests.length})`, count: failedQuests.length, visible: true },
    { id: "UNKNOWN", label: `UNKNOWN (${unknownQuests.length})`, count: unknownQuests.length, visible: hasUnknownQuests },
  ];

  return {
    activeQuests,
    completedQuests,
    failedQuests,
    unknownQuests,
    hasUnknownQuests,
    effectiveFilter,
    tabs,
    displayedQuests,
    emptyMessage: EMPTY_MESSAGES[effectiveFilter],
  };
}
