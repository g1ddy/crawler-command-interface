import { useId } from "react";
import type { ProjectedObservationValue } from "../../../app/domain/types";
import type { DerivedRatingsPresentation } from "./public";
import { TelemetryBadge } from "../timeline/public.tsx";
import { FeatureHeader } from "../../shared/ui/FeatureHeader.tsx";
import { Panel } from "../../shared/ui/Panel";
import styles from "./RatingsView.module.css";

export function RatingsView({
  presentation,
  selectedSequence,
  onInspectObservation,
}: {
  presentation: DerivedRatingsPresentation;
  selectedSequence?: number;
  onInspectObservation: (o: ProjectedObservationValue) => void;
}) {
  const leaderboardCaptionId = useId();
  const leaderboard = presentation.leaderboard;

  return (
    <section className={styles.viewContent}>
      <FeatureHeader
        eyebrow="BROADCAST TELEMETRY"
        title="RATINGS"
        trailing={<b className={styles.audienceBadge}>{presentation.audienceBadgeLabel}</b>}
      />
      {!presentation.hasMetrics ? (
        <Panel title="RATINGS UNAVAILABLE">
          <p className={styles.unavailableText}>
            No authored broadcast metrics are available at this sequence.
          </p>
        </Panel>
      ) : (
        <>
          {presentation.groups.length > 0 && (
            <div className={styles.broadcastPage}>
              {presentation.groups.map((group) => (
                <Panel key={group.group} title={group.title}>
                  <div className={styles.metricGroup}>
                    {group.metrics.map((metric) => (
                      <div key={metric.key} className={styles.metricRow}>
                        <span className={styles.metricLabel}>{metric.label}</span>
                        <b className={styles.metricValue}>
                          {typeof metric.value === "number"
                            ? metric.value.toLocaleString()
                            : metric.value}
                        </b>
                        <div className={styles.metricBadge}>
                          <TelemetryBadge
                            observation={metric.observation}
                            selectedSequence={selectedSequence}
                            onClick={
                              metric.observation
                                ? () => onInspectObservation(metric.observation!)
                                : undefined
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Panel>
              ))}
            </div>
          )}

          {leaderboard && (
            <Panel title="TOP-10 LEADERBOARD" ariaLabel="Top-10 Crawler Leaderboard">
              <div className={styles.leaderboardHeader}>
                <div className={styles.leaderboardTitleBlock}>
                  <span className={styles.leaderboardLabel}>{leaderboard.label}</span>
                  {leaderboard.note && (
                    <p className={styles.leaderboardNote}>{leaderboard.note}</p>
                  )}
                </div>
                <div className={styles.leaderboardMeta}>
                  <span
                    className={`${styles.statusPill} ${
                      leaderboard.status === "draft" ? styles.statusDraft : styles.statusOfficial
                    }`}
                  >
                    {leaderboard.statusLabel}
                  </span>
                  <span className={styles.sequencePill}>SEQ {leaderboard.publishedAtSequence}</span>
                </div>
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-labelledby={leaderboardCaptionId}
                className={styles.tableWrapper}
              >
                <table className={styles.leaderboardTable}>
                  <caption id={leaderboardCaptionId} className={styles.srOnly}>
                    {leaderboard.label} ({leaderboard.statusLabel})
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col" className={styles.colRank}>RANK</th>
                      <th scope="col" className={styles.colCrawler}>CRAWLER</th>
                      <th scope="col" className={styles.colLevel}>LEVEL</th>
                      {leaderboard.hasBounties && (
                        <th scope="col" className={styles.colBounty}>BOUNTY</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.entries.map((entry) => {
                      const rowClass = entry.isCarl
                        ? styles.rowCarl
                        : entry.isPartyMember
                        ? styles.rowParty
                        : "";
                      return (
                        <tr key={`${entry.rank}-${entry.crawlerName}`} className={rowClass}>
                          <td className={styles.cellRank}>{entry.rankLabel}</td>
                          <th scope="row" className={styles.cellCrawler}>
                            <span className={styles.crawlerNameText}>{entry.crawlerName}</span>
                            {entry.isCarl && <span className={styles.memberTag}>YOU</span>}
                            {!entry.isCarl && entry.isPartyMember && (
                              <span className={styles.memberTag}>PARTY</span>
                            )}
                          </th>
                          <td className={styles.cellLevel}>{entry.levelLabel}</td>
                          {leaderboard.hasBounties && (
                            <td className={styles.cellBounty}>{entry.bountyLabel}</td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}
        </>
      )}
    </section>
  );
}
