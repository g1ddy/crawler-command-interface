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

export function TimelineEvidence({ observations, sequence, onInspectObservation, onClose, isModal = false }: TimelineEvidenceProps) {
  const presentation = useMemo(
    () => (observations ? deriveTimelineEvidencePresentation(observations) : null),
    [observations],
  );

  const content = (
    <Panel title="POINT-IN-TIME SOURCED TELEMETRY & HUD READINGS">
      <p style={{ fontSize: "11px", color: "#8fa1aa", marginBottom: "12px" }}>
        The following Sourced Telemetry readings are projected at Sequence #{sequence}. Stated facts represent explicit source observations, while estimated values use bounded linear interpolation across phase boundaries.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        {presentation ? (
          <>
            <div style={{ background: "#06131c", border: "1px solid #1f4252", padding: "10px", borderRadius: "4px" }}>
              <h3 style={{ fontSize: "11px", color: "#1bd9ff", margin: "0 0 8px 0" }}>CRAWLER CONDITION &amp; ATTRIBUTES</h3>
              {presentation.conditionAndAttributes.length === 0 ? (
                <p style={{ fontSize: "10px", color: "#6a8592" }}>No condition or attribute observations at this sequence.</p>
              ) : (
                <div style={{ display: "grid", gap: "6px" }}>
                  {presentation.conditionAndAttributes.map((row) => (
                    <div key={row.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "10px", background: "#0b1c27", padding: "4px 8px" }}>
                      <span>{row.label}: <strong style={{ color: "#fff" }}>{row.valueText}</strong></span>
                      <TelemetryBadge observation={row.observation} selectedSequence={sequence} onClick={() => onInspectObservation?.(row.observation)} />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ background: "#06131c", border: "1px solid #1f4252", padding: "10px", borderRadius: "4px" }}>
              <h3 style={{ fontSize: "11px", color: "#1bd9ff", margin: "0 0 8px 0" }}>XP PROGRESS &amp; BROADCAST METRICS</h3>
              {presentation.xpAndBroadcast.length === 0 ? (
                <p style={{ fontSize: "10px", color: "#6a8592" }}>No XP or broadcast observations at this sequence.</p>
              ) : (
                <div style={{ display: "grid", gap: "6px" }}>
                  {presentation.xpAndBroadcast.map((row) => (
                    <div key={row.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "10px", background: "#0b1c27", padding: "4px 8px" }}>
                      <span>{row.label}: <strong style={{ color: "#fff" }}>{row.valueText}</strong></span>
                      <TelemetryBadge observation={row.observation} selectedSequence={sequence} onClick={() => onInspectObservation?.(row.observation)} />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ background: "#06131c", border: "1px solid #1f4252", padding: "10px", borderRadius: "4px", gridColumn: "1 / -1" }}>
              <h3 style={{ fontSize: "11px", color: "#1bd9ff", margin: "0 0 8px 0" }}>FLOOR METRICS</h3>
              {presentation.floorMetrics.length === 0 ? (
                <p style={{ fontSize: "10px", color: "#6a8592" }}>No floor metrics sourced at this sequence.</p>
              ) : (
                presentation.floorMetrics.map((row) => (
                  <div key={row.key} className="telemetry-metric-row">
                    <span>{row.label}: <strong>{row.valueText}</strong></span>
                    <TelemetryBadge observation={row.observation} selectedSequence={sequence} onClick={() => onInspectObservation?.(row.observation)} />
                  </div>
                ))
              )}
            </div>
            <div style={{ background: "#06131c", border: "1px solid #1f4252", padding: "10px", borderRadius: "4px", gridColumn: "1 / -1" }}>
              <h3 style={{ fontSize: "11px", color: "#1bd9ff", margin: "0 0 8px 0" }}>OBSERVED INVENTORY &amp; EQUIPMENT</h3>
              {presentation.inventoryAndEquipment.length === 0 ? (
                <p style={{ fontSize: "10px", color: "#6a8592" }}>No inventory or equipment observations at this sequence.</p>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "6px" }}>
                  {presentation.inventoryAndEquipment.map((row) => (
                    <div key={row.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "10px", background: "#0b1c27", padding: "4px 8px" }}>
                      <span>{row.label}: <strong style={{ color: "#fff" }}>{row.valueText}</strong></span>
                      <TelemetryBadge observation={row.observation} selectedSequence={sequence} onClick={() => onInspectObservation?.(row.observation)} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <p style={{ fontSize: "11px", color: "#8fa1aa" }}>No telemetry projected.</p>
        )}
      </div>
    </Panel>
  );
  if (!isModal) return content;
  return <div className="modal-backdrop" onClick={onClose}><div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "800px", maxHeight: "85vh", overflowY: "auto" }}><div className="modal-header" style={{ marginBottom: "12px" }}><div><p className="eyebrow">TELEMETRY &amp; EVIDENCE INSPECTOR</p><h2>SOURCED HUD OBSERVATIONS</h2></div>{onClose && <button className="close-btn" onClick={onClose}>✕</button>}</div>{content}<div className="modal-footer" style={{ marginTop: "12px" }}><button className="outline" onClick={onClose}>CLOSE</button></div></div></div>;
}
