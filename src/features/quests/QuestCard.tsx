import React from "react";
import type { PresentationTone } from "../../presentation/semantic/public";
import type { DerivedQuestCard } from "./quests-presentation";

const TONE_STYLE_MAP: Record<PresentationTone, { background: string; color: string; borderColor: string }> = {
  positive: { background: "#133822", color: "#6bf1b1", borderColor: "#288e58" },
  danger: { background: "#4a1215", color: "#ff8a90", borderColor: "#9e2d35" },
  info: { background: "#103242", color: "#86cbff", borderColor: "#1f5873" },
  muted: { background: "#103242", color: "#86cbff", borderColor: "#1f5873" },
  neutral: { background: "#103242", color: "#86cbff", borderColor: "#1f5873" },
  warning: { background: "#3c2f10", color: "#ffd36e", borderColor: "#8f6f1f" },
  accent: { background: "#103242", color: "#86cbff", borderColor: "#1f5873" },
};

interface QuestCardProps {
  quest: DerivedQuestCard;
}

export function QuestCard({ quest }: QuestCardProps) {
  const toneStyle = TONE_STYLE_MAP[quest.tone] ?? TONE_STYLE_MAP.info;
  return (
    <article className={`quest ${quest.status}`} data-tone={quest.tone}>
      <header>
        <h2>{quest.title}</h2>
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <i
            style={{
              fontStyle: "normal",
              fontSize: "9px",
              padding: "5px",
              background: toneStyle.background,
              color: toneStyle.color,
              border: `1px solid ${toneStyle.borderColor}`,
            }}
          >
            {quest.statusLabel}
          </i>
          <i>{quest.urgency}</i>
        </div>
      </header>
      <ul>
        {quest.goals.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <footer>
        REWARDS <b>{quest.rewards}</b>
      </footer>
    </article>
  );
}
