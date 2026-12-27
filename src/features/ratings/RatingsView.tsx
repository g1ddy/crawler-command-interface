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
    </section>
  );
}
