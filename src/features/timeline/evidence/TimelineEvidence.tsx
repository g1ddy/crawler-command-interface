"use client";
import { useMemo } from "react";
import type {
  ProjectedObservationsState,
  ProjectedObservationValue,
  ProjectedItemObservation,
  ProjectedEquipmentObservation,
  TimelineSource,
} from "../../../../app/domain/types";
import { TelemetryBadge } from "./TelemetryBadge";
import { Panel } from "../../../shared/ui/Panel";
import { deriveTimelineEvidencePresentation } from "./evidencePresentation";

interface TimelineEvidenceProps {
  observations?: ProjectedObservationsState;
  sequence: number;
  sources: TimelineSource[];
  onInspectObservation?: (
    obs: ProjectedObservationValue | ProjectedItemObservation | ProjectedEquipmentObservation
  ) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export function TimelineEvidence({
  observations,
  sequence,
  onInspectObservation,
  onClose,
  isModal = false,
}: TimelineEvidenceProps) {
  const presentation = useMemo(
    () => (observations ? deriveTimelineEvidencePresentation(observations) : null),
    [observations],
  );

  const SectionHeading = isModal ? "h2" : "h3";

  const body = (
    <>
      <p className="muted-note">
        The following Sourced Telemetry readings are projected at Sequence #{sequence}. Stated facts represent explicit source observations, while estimated values use bounded linear interpolation across phase boundaries.
      </p>
      <div className="evidence-grid">
        {presentation ? (
          <>
            <section className="modal-section">
              <SectionHeading>CRAWLER CONDITION &amp; ATTRIBUTES</SectionHeading>
              {presentation.conditionAndAttributes.length === 0 ? (
                <p className="empty-notice">No condition or attribute observations at this sequence.</p>
              ) : (
                <div className="evidence-list">
                  {presentation.conditionAndAttributes.map((row) => (
                    <div key={row.key} className="telemetry-metric-row">
                      <span>
                        {row.label}: <strong>{row.valueText}</strong>
                      </span>
                      <TelemetryBadge
                        observation={row.observation}
                        selectedSequence={sequence}
                        onClick={() => onInspectObservation?.(row.observation)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section className="modal-section">
              <SectionHeading>XP PROGRESS &amp; BROADCAST METRICS</SectionHeading>
              {presentation.xpAndBroadcast.length === 0 ? (
                <p className="empty-notice">No XP or broadcast observations at this sequence.</p>
              ) : (
                <div className="evidence-list">
                  {presentation.xpAndBroadcast.map((row) => (
                    <div key={row.key} className="telemetry-metric-row">
                      <span>
                        {row.label}: <strong>{row.valueText}</strong>
                      </span>
                      <TelemetryBadge
                        observation={row.observation}
                        selectedSequence={sequence}
                        onClick={() => onInspectObservation?.(row.observation)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section className="modal-section evidence-grid-span">
              <SectionHeading>FLOOR METRICS</SectionHeading>
              {presentation.floorMetrics.length === 0 ? (
                <p className="empty-notice">No floor metrics sourced at this sequence.</p>
              ) : (
                <div className="evidence-list">
                  {presentation.floorMetrics.map((row) => (
                    <div key={row.key} className="telemetry-metric-row">
                      <span>
                        {row.label}: <strong>{row.valueText}</strong>
                      </span>
                      <TelemetryBadge
                        observation={row.observation}
                        selectedSequence={sequence}
                        onClick={() => onInspectObservation?.(row.observation)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section className="modal-section evidence-grid-span">
              <SectionHeading>OBSERVED INVENTORY &amp; EQUIPMENT</SectionHeading>
              {presentation.inventoryAndEquipment.length === 0 ? (
                <p className="empty-notice">No inventory or equipment observations at this sequence.</p>
              ) : (
                <div className="evidence-subgrid">
                  {presentation.inventoryAndEquipment.map((row) => (
                    <div key={row.key} className="telemetry-metric-row">
                      <span>
                        {row.label}: <strong>{row.valueText}</strong>
                      </span>
                      <TelemetryBadge
                        observation={row.observation}
                        selectedSequence={sequence}
                        onClick={() => onInspectObservation?.(row.observation)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <p className="muted-note">No telemetry projected.</p>
        )}
      </div>
    </>
  );

  if (!isModal) {
    return <Panel title="POINT-IN-TIME SOURCED TELEMETRY & HUD READINGS">{body}</Panel>;
  }

  return (
    <div className="modal-content modal-content--wide">
      <div className="modal-header">
        <div>
          <p className="eyebrow">TELEMETRY &amp; EVIDENCE INSPECTOR</p>
          <h1>SOURCED HUD OBSERVATIONS</h1>
        </div>
        {onClose && (
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close timeline evidence"
          >
            ✕
          </button>
        )}
      </div>
      {body}
      <div className="modal-footer">
        <button type="button" className="outline" onClick={onClose}>
          CLOSE
        </button>
      </div>
    </div>
  );
}
