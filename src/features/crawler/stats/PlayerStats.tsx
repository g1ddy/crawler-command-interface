import type { AttributeName, ProjectedObservationValue } from "../../../../app/domain/types";
import { TelemetryBadge } from "../../timeline/public.tsx";
import { Panel } from "../../../shared/ui/Panel";
import type { CrawlerActions } from "../../../application/crawler-action-contracts";
import type { DerivedCrawlerPresentation } from "../crawler-presentation";
import styles from "../CrawlerView.module.css";

const COLOR_MAP: Record<string, string> = {
  red: styles.redFill,
  green: styles.greenFill,
  yellow: styles.yellowFill,
  blue: styles.blueFill,
  purple: styles.purpleFill,
};

export function PlayerStats({
  presentation,
  isLive = true,
  onInspectStat,
  onInspectObservation,
  actions,
}: {
  presentation: DerivedCrawlerPresentation;
  isLive?: boolean;
  onInspectStat: (stat: string) => void;
  onInspectObservation: (observation: ProjectedObservationValue) => void;
  actions: CrawlerActions;
}) {
  const {
    name,
    portraitInitial,
    crawlerNumber,
    race,
    class: crawlerClass,
    level,
    xp,
    maxXp,
    xpPercent,
    xpObservation,
    xpAuthority,
    availablePoints,
    availablePointsObservation,
    availablePointsAuthority,
    canAllocatePoints,
    sharedAttributesObservation,
    sharedAttributesAuthority,
    hasSharedAttributesEvidence,
    attributes,
    sequence,
  } = presentation;

  return (
    <>
      <header className={styles.profile}>
        <div className={styles.portrait} aria-hidden="true">{portraitInitial}</div>
        <div className={styles.identity}>
          <p className={styles.eyebrow}>
            {crawlerNumber ? `CRAWLER #${crawlerNumber}` : "CRAWLER"}
          </p>
          <h1>{name}</h1>
        </div>
        <div className={styles.metaChips}>
          <i>LEVEL {level ?? "—"}</i>
          <i>RACE: {race}</i>
          <i>CLASS: {crawlerClass}</i>
        </div>
        <div className={styles.xp}>
          <div className={styles.xpHeader}>
            <span className={styles.xpLabel}>
              EXPERIENCE
              <TelemetryBadge
                observation={xpObservation}
                displayAuthority={xpAuthority}
                selectedSequence={sequence}
                onClick={() => {
                  if (xpObservation) onInspectObservation(xpObservation);
                }}
              />
            </span>
            <b className={styles.xpValue}>
              {xp?.toLocaleString() ?? "—"} / {maxXp?.toLocaleString() ?? "—"}
            </b>
          </div>
          <em className={styles.xpTrack} aria-hidden="true">
            {xpPercent != null ? (
              <b className={styles.xpFill} style={{ width: `${xpPercent}%` }} />
            ) : null}
          </em>
        </div>
      </header>
      <Panel
        title="PLAYER ATTRIBUTES"
        action={
          hasSharedAttributesEvidence ? (
            <TelemetryBadge
              observation={sharedAttributesObservation}
              displayAuthority={sharedAttributesAuthority}
              selectedSequence={sequence}
              onClick={() => {
                if (sharedAttributesObservation) onInspectObservation(sharedAttributesObservation);
              }}
            />
          ) : undefined
        }
      >
        <div className={styles.stats}>
          {attributes.map((attr) => {
            const { name: attrName, color, tone, value, meterPercent, causalValue, observation, displayAuthority } = attr;
            const fillClass = COLOR_MAP[color] ?? styles.redFill;
            return (
              <div key={attrName} className={styles.statRow} data-tone={tone}>
                <div className={styles.statClickable}>
                  <button type="button" className={styles.statNameBtn} onClick={() => onInspectStat(attrName)}>
                    <span className={styles.statHeader}>
                      <span className={styles.statLabel}>
                        {attrName}
                        <svg
                          className={styles.inspectIcon}
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <circle cx="11" cy="11" r="7" />
                          <line x1="20" y1="20" x2="16.2" y2="16.2" />
                        </svg>
                      </span>
                      <b className={styles.statValue}>{value ?? "—"}</b>
                    </span>
                    <em className={styles.meterTrack} aria-hidden="true">
                      {meterPercent != null ? (
                        <i
                          className={`${styles.meterFill} ${fillClass}`}
                          style={{ width: `${meterPercent}%` }}
                        />
                      ) : null}
                    </em>
                  </button>
                  {!hasSharedAttributesEvidence && (
                    <TelemetryBadge
                      observation={observation}
                      causalValue={causalValue}
                      displayAuthority={displayAuthority}
                      selectedSequence={sequence}
                      onClick={() => observation && onInspectObservation(observation)}
                    />
                  )}
                </div>
                <div className={styles.attrActions}>
                  <button
                    type="button"
                    className={styles.attrBtn}
                    disabled={!(isLive && canAllocatePoints)}
                    onClick={() => isLive && canAllocatePoints && actions.allocateAttribute(attrName as AttributeName)}
                    aria-label={`Allocate attribute point to ${attrName}`}
                  >
                    +1
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <div className={styles.pointsBanner}>
          <span>AVAILABLE STAT POINTS</span>
          <div className={styles.pointsMeta}>
            <b className={canAllocatePoints ? styles.hasPoints : ""}>{availablePoints ?? "—"}</b>
            <TelemetryBadge
              observation={availablePointsObservation}
              displayAuthority={availablePointsAuthority}
              selectedSequence={sequence}
              onClick={() => availablePointsObservation && onInspectObservation(availablePointsObservation)}
            />
          </div>
        </div>
      </Panel>
    </>
  );
}
