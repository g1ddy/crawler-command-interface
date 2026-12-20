"use client";
import { useState, useMemo } from "react";
import type { Quest } from "../../../app/domain/types";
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

  return (
    <section className="view-content">
      <header className="title">
        <div>
          <p className="eyebrow">OBJECTIVES &amp; MISSIONS</p>
          <h1>QUESTS</h1>
        </div>
        <div className="subnav" aria-label="Quest status filters">
          {presentation.tabs
            .filter((tab) => tab.visible)
            .map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={presentation.effectiveFilter === tab.id ? "on" : ""}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
        </div>
      </header>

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
