import { Panel } from "../../shared/ui/Panel.tsx";
import {
  getAwardLedgerDetail,
  getAwardStatusLabel,
  type AwardHistoryItem,
} from "./awardHistory.ts";
import styles from "./InventoryView.module.css";

export function InventoryAwardsView({
  awards,
}: {
  awards: AwardHistoryItem[];
}) {
  return (
    <div className={styles.awardsLayout}>
      <Panel title="AWARDS / BOXES">
        <p className={styles.itemDesc}>
          Historical record of earned awards and boxes.
        </p>
        {awards.length > 0 ? (
          <div className={styles.awardGrid}>
            {awards.map((award) => (
              <article
                key={award.id}
                className={`${styles.awardCard} ${styles[award.rarity as keyof typeof styles] ?? ""}`}
                aria-label={`${award.name} award`}
              >
                <i aria-hidden="true">▣</i>
                <strong>{award.name}</strong>
                <small>{getAwardStatusLabel(award)}</small>
              </article>
            ))}
          </div>
        ) : (
          <p className={styles.emptyNotice}>
            No source-backed awards are available at this replay sequence.
          </p>
        )}
      </Panel>
      <Panel title="AWARD LEDGER">
        {awards.length > 0 ? (
          <div className={styles.compact}>
            {awards.map((award) => (
              <span key={award.id}>
                <strong>{award.name}</strong>
                <br />
                Awarded by {award.achievementTitle} · SEQ #{award.awardedAtSequence}
                <br />
                {getAwardLedgerDetail(award)}
              </span>
            ))}
          </div>
        ) : (
          <p className={styles.emptyNotice}>
            Award history is unavailable until a replay-visible box acquisition
            is explicitly caused by an achievement unlock.
          </p>
        )}
      </Panel>
    </div>
  );
}
