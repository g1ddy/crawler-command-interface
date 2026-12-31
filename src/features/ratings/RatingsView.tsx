import { useId, useState } from "react";
import type { ProjectedObservationValue } from "../../../app/domain/types";
import type { DerivedRatingsPresentation } from "./public";
import type { SponsorshipFilter } from "./ratings-presentation.ts";
import { TelemetryBadge } from "../timeline/public.tsx";
import { FeatureHeader } from "../../shared/ui/FeatureHeader.tsx";
import { Panel } from "../../shared/ui/Panel";
import styles from "./RatingsView.module.css";

const SPONSORSHIP_FILTERS: Array<{ id: SponsorshipFilter; label: string }> = [
  { id: "carl", label: "CARL" },
  { id: "donut", label: "DONUT" },
  { id: "katia", label: "KATIA" },
  { id: "all", label: "ALL" },
];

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
  const [sponsorFilter, setSponsorFilter] = useState<SponsorshipFilter>("carl");
  const leaderboard = presentation.leaderboard;
  const sponsorship = presentation.sponsorship;

  const visibleSponsorships = sponsorship
    ? sponsorFilter === "all"
      ? sponsorship.entries
      : sponsorship.entries.filter((entry) => entry.recipient === sponsorFilter)
    : [];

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

          {sponsorship && (
            <Panel title="SPONSORSHIP" ariaLabel="Formal Sponsorship Contracts">
              <div className={styles.sponsorshipHeader}>
                <div className={styles.leaderboardTitleBlock}>
                  <span className={styles.leaderboardLabel}>
                    {sponsorFilter === "all"
                      ? `Formal Patronage Contracts (${sponsorship.entries.filter((e) => e.status === "active").length} active)`
                      : `Formal Patronage Contracts · ${sponsorship.activeSlotsByRecipient[sponsorFilter]} / ${sponsorship.maxSlots} SLOTS`}
                  </span>
                  <p className={styles.leaderboardNote}>
                    Explicit Syndicate patronage contracts (Slots 1–3), separate from audience ratings and broadcast sponsor interest.
                  </p>
                </div>
                <div
                  role="group"
                  aria-label="Filter sponsorships by crawler"
                  className={styles.sponsorshipFilterGroup}
                >
                  {SPONSORSHIP_FILTERS.map((filter) => {
                    const count = sponsorship.countsByFilter[filter.id];
                    if (filter.id !== "all" && count === 0) return null;
                    const pressed = sponsorFilter === filter.id;
                    return (
                      <button
                        key={filter.id}
                        type="button"
                        aria-pressed={pressed}
                        className={`${styles.filterBtn} ${pressed ? styles.filterBtnActive : ""}`}
                        onClick={() => setSponsorFilter(filter.id)}
                      >
                        {filter.label} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {visibleSponsorships.length === 0 ? (
                <p className={styles.unavailableText}>
                  No formal sponsorship contracts recorded for this crawler at this sequence.
                </p>
              ) : (
                <ul className={styles.sponsorshipList} role="list">
                  {visibleSponsorships.map((entry) => (
                    <li
                      key={entry.sponsorshipId}
                      className={`${styles.sponsorshipCard} ${
                        entry.status === "voided" ? styles.sponsorshipVoided : ""
                      }`}
                    >
                      <div className={styles.sponsorshipCardTop}>
                        <div className={styles.sponsorshipIdentity}>
                          <span className={styles.slotBadge}>{entry.slotLabel}</span>
                          {sponsorFilter === "all" && (
                            <span className={styles.memberTag}>{entry.recipientLabel}</span>
                          )}
                          <strong className={styles.sponsorName}>{entry.sponsorName}</strong>
                          {entry.organization && (
                            <span className={styles.sponsorOrg}>{entry.organization}</span>
                          )}
                        </div>
                        <div className={styles.leaderboardMeta}>
                          <span
                            className={`${styles.statusPill} ${
                              entry.status === "active"
                                ? styles.statusOfficial
                                : styles.statusVoided
                            }`}
                          >
                            {entry.statusLabel}
                          </span>
                          <span className={styles.sequencePill}>SEQ {entry.updatedAtSequence}</span>
                        </div>
                      </div>
                      {(entry.benefits || entry.obligations || entry.note) && (
                        <dl className={styles.sponsorshipDetails}>
                          {entry.benefits && (
                            <div className={styles.sponsorshipDetailRow}>
                              <dt>Benefits</dt>
                              <dd>{entry.benefits}</dd>
                            </div>
                          )}
                          {entry.obligations && (
                            <div className={styles.sponsorshipDetailRow}>
                              <dt>Obligations</dt>
                              <dd>{entry.obligations}</dd>
                            </div>
                          )}
                          {entry.note && (
                            <div className={styles.sponsorshipDetailRow}>
                              <dt>Note</dt>
                              <dd>{entry.note}</dd>
                            </div>
                          )}
                        </dl>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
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
