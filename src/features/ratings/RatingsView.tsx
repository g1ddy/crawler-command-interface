import type { ProjectedObservationValue } from "../../../app/domain/types";
import type { DerivedRatingsPresentation } from "./public";
import { TelemetryBadge } from "../timeline/public.tsx";
import { Panel } from "../../shared/ui/Panel";
import styles from "./RatingsView.module.css";

export function RatingsView({ presentation, selectedSequence, onInspectObservation }: { presentation: DerivedRatingsPresentation; selectedSequence?: number; onInspectObservation: (o: ProjectedObservationValue) => void }) {
  return <section className={styles.viewContent}>
    <header className={styles.title}>
      <div><p className={styles.eyebrow}>BROADCAST TELEMETRY</p><h1>RATINGS</h1></div>
      <b className={styles.audienceBadge}>{presentation.audienceBadgeLabel}</b>
    </header>
    {!presentation.hasMetrics ? <Panel title="RATINGS UNAVAILABLE"><p className={styles.unavailableText}>No authored broadcast metrics are available at this sequence.</p></Panel> : <div className={styles.broadcastPage}>
      {presentation.groups.map(group => <Panel key={group.group} title={group.title}><div className={styles.metricGroup}>
        {group.metrics.map(metric => <div key={metric.key} className={styles.metricRow}>
          <span className={styles.metricText}><b className={styles.metricValue}>{typeof metric.value === "number" ? metric.value.toLocaleString() : metric.value}</b>{" "}{metric.label}</span>
          <TelemetryBadge observation={metric.observation} selectedSequence={selectedSequence} onClick={metric.observation ? () => onInspectObservation(metric.observation!) : undefined} />
        </div>)}
      </div></Panel>)}
    </div>}
  </section>;
}
