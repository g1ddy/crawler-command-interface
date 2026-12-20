import type { DerivedQuestCard } from "./quests-presentation";

interface QuestCardProps {
  quest: DerivedQuestCard;
}

export function QuestCard({ quest }: QuestCardProps) {
  return (
    <article className={`quest ${quest.status}`} data-tone={quest.tone}>
      <header>
        <h2>{quest.title}</h2>
        <div className="quest-tags">
          <i className="tone-badge" data-tone={quest.tone}>
            {quest.statusLabel}
          </i>
          <i className="quest-urgency">{quest.urgency}</i>
        </div>
      </header>
      <ul>
        {quest.goals.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <footer>
        <span>REWARDS</span>
        <b>{quest.rewards}</b>
      </footer>
    </article>
  );
}
