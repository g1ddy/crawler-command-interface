import type { ProjectedObservationValue, ActiveEffect } from "../../../../app/domain/types.ts";
import { TelemetryBadge } from "../../timeline/public.tsx";
import { Panel } from "../../../shared/ui/Panel.tsx";
import type { DerivedCrawlerPresentation, DerivedVitalPresentation } from "../crawler-presentation.ts";
import styles from "../CrawlerView.module.css";

const METER_COLOR_MAP: Record<string, string> = {
  red: styles.redFill,
  blue: styles.blueFill,
  yellow: styles.yellowFill,
};

function Vital({
  vital,
  sequence,
  inspect,
}: {
  vital: DerivedVitalPresentation;
  sequence: number;
  inspect: (o: ProjectedObservationValue) => void;
}) {
  const {
    name,
    current,
    formattedCurrent,
    formattedMaximum,
    percent,
    observation,
    causalValue,
    displayAuthority,
    color,
    tone,
  } = vital;
  const fillClass = current !== null ? METER_COLOR_MAP[color] ?? styles.redFill : "";

  return (
    <div className={styles.vitalRow} data-tone={tone}>
      <div className={styles.vitalHeader}>
        <span className={styles.vitalLabel}>
          {name}
          <TelemetryBadge
            observation={observation}
            causalValue={causalValue}
            displayAuthority={displayAuthority}
            selectedSequence={sequence}
            onClick={() => observation && inspect(observation)}
          />
        </span>
        <b className={styles.vitalValue}>
          {formattedCurrent} / {formattedMaximum}
        </b>
      </div>
      <em className={styles.meterTrack} aria-hidden="true">
        {percent !== null ? (
          <i className={`${styles.meterFill} ${fillClass}`.trim()} style={{ width: `${percent}%` }} />
        ) : null}
      </em>
    </div>
  );
}

export function HealthConditions({
  presentation,
  onInspectObservation,
}: {
  presentation: DerivedCrawlerPresentation;
  onInspectObservation: (o: ProjectedObservationValue) => void;
}) {
  const { vitals, effects, sequence } = presentation;
  const { beneficial, harmful, injuries, other, status: effectsStatus } = effects;
  const heading =
    presentation.name && presentation.name !== "—"
      ? `${presentation.name} · HEALTH & CONDITIONS`
      : "HEALTH & CONDITIONS";

  const renderEffects = (effectList: ActiveEffect[], cardClass?: string) =>
    effectList.length ? (
      effectList.map((e) => (
        <div key={e.effectId} className={`${styles.effectCard} ${cardClass ?? ""}`}>
          <b>{e.durationSeconds}s</b>
          <span>
            {e.icon} {e.name}
          </span>
          <small>{e.description}</small>
        </div>
      ))
    ) : (
      <p className={styles.emptyNotice}>NONE</p>
    );

  return (
    <>
      <header className={styles.sectionHeader}>
        <h1>{heading}</h1>
      </header>
      <div className={styles.twoCol}>
        <Panel title="VITALS">
          <div className={styles.meters}>
            {vitals.map((v) => (
              <Vital key={v.name} vital={v} sequence={sequence} inspect={onInspectObservation} />
            ))}
          </div>
        </Panel>
        <Panel title="CONDITIONS">
          <div className={styles.effects}>
            {effectsStatus === "unavailable" ? (
              <p className={styles.emptyNotice}>UNAVAILABLE</p>
            ) : effectsStatus === "known-empty" ? (
              <p className={styles.emptyNotice}>NO ACTIVE EFFECTS</p>
            ) : (
              <>
                <p className={styles.eyebrow}>INJURIES</p>
                {renderEffects(injuries, styles.badEffect)}
                <p className={styles.eyebrow}>BENEFICIAL EFFECTS</p>
                {renderEffects(beneficial, styles.goodEffect)}
                <p className={styles.eyebrow}>HARMFUL EFFECTS</p>
                {renderEffects(harmful, styles.badEffect)}
                <p className={styles.eyebrow}>OTHER / STATUS CONDITIONS</p>
                {renderEffects(other)}
              </>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
