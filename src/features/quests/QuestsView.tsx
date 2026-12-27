"use client";
import { useState, useMemo } from "react";
import type { Quest } from "../../../app/domain/types";
import { FeatureHeader } from "../../shared/ui/FeatureHeader.tsx";
import { QuestCard } from "./QuestCard";
import { deriveQuestsPresentation, type QuestFilter } from "./quests-presentation";

interface QuestsViewProps {
  quests: Quest[];
}

export function QuestsView({ quests }: QuestsViewProps) {
  const [filter, setFilter] = useState<QuestFilter>("ACTIVE");

  const presentation = useMemo(
    () => deriveQuestsPresentation({ quests, filter }),
    [quests, filter],
  );

  const filterOptions = presentation.tabs
    .filter((tab) => tab.visible)
    .map((tab) => ({
      id: tab.id,
      label: tab.label,
      active: presentation.effectiveFilter === tab.id,
      onSelect: () => setFilter(tab.id),
    }));

  return (
    <section className="view-content">
      <FeatureHeader
        eyebrow="OBJECTIVES & MISSIONS"
        title="QUESTS"
        filters={filterOptions}
        filtersLabel="Quest status filters"
      />

      <div className="quests-container">
        {presentation.displayedQuests.length > 0 ? (
          presentation.displayedQuests.map((quest) => (
            <QuestCard key={quest.questId} quest={quest} />
          ))
        ) : (
          <p className="empty-notice">{presentation.emptyMessage}</p>
        )}
      </div>
    </section>
  );
}
