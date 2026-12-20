"use client";
import { useMemo } from "react";
import type {
  ProjectedEquipmentObservation,
  ProjectedItemObservation,
  ProjectedObservationValue,
  TimelineSource,
} from "../../../../app/domain/types";
import { deriveTelemetryInspectorPresentation } from "./evidencePresentation";

export function TelemetryInspectorModal({
  observation,
  sources = [],
  onClose,
}: {
  observation: ProjectedObservationValue | ProjectedItemObservation | ProjectedEquipmentObservation;
  sources?: TimelineSource[];
  onClose: () => void;
}) {
  const presentation = useMemo(
    () => deriveTelemetryInspectorPresentation(observation, sources),
    [observation, sources],
  );
  const statusColor = presentation.statusTone === "positive" ? "#4ee88a" : "#ffd052";

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(event) => event.stopPropagation()} style={{ maxWidth: "600px" }}>
        <div className="modal-header">
          <div>
            <p className="eyebrow">TELEMETRY OBSERVATION &amp; PROVENANCE</p>
            <h2>{presentation.keyLabel}</h2>
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div style={{ background: "#06131c", padding: "12px", border: "1px solid #1f4252", borderRadius: "4px", marginBottom: "14px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", fontSize: "11px" }}>
            <div>
              <span style={{ color: "#7fa0ac" }}>STATUS:</span>{" "}
              <strong style={{ color: statusColor }} data-tone={presentation.statusTone}>
                {presentation.statusLabel}
              </strong>
            </div>
            <div>
              <span style={{ color: "#7fa0ac" }}>CALCULATION BASIS:</span>{" "}
              <strong style={{ color: "#9be2f3" }}>{presentation.basis}</strong>
            </div>
            <div>
              <span style={{ color: "#7fa0ac" }}>{presentation.valueKindLabel}:</span>{" "}
              <strong
                style={presentation.valueKindLabel === "OBSERVED VALUE" ? { color: "#1bd9ff", fontSize: "14px" } : undefined}
              >
                {presentation.valueLabel}
              </strong>
            </div>
          </div>
        </div>
        <p className="eyebrow">
          ANCHOR OBSERVATIONS &amp; PROVENANCE ({presentation.referenceObservationIds.length})
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "14px" }}>
          {presentation.referenceObservationIds.map((id) => (
            <div key={id} style={{ background: "#091924", border: "1px solid #1d3e4e", padding: "6px 10px", borderRadius: "3px", fontSize: "10px", color: "#8ca8b3" }}>
              <strong>Observation ID:</strong> <span style={{ color: "#1bd9ff" }}>{id}</span>
            </div>
          ))}
        </div>
        <p className="eyebrow">
          CITED EVIDENCE &amp; LOCATORS ({presentation.evidenceItems.length})
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "14px" }}>
          {presentation.evidenceItems.map((item, index) => (
            <div key={index} style={{ background: "#081622", border: "1px solid #1c3c4b", borderRadius: "4px", padding: "8px 10px", fontSize: "11px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", alignItems: "center" }}>
                <strong>{item.sourceTitle}</strong>
                <span className="tag">{item.confidenceLabel}</span>
              </div>
              <p style={{ margin: "2px 0", color: "#8da5ae", fontSize: "10px" }}>
                Locator: <span style={{ color: "#ffb74d" }}>{item.locator}</span>
              </p>
              {item.note && (
                <p style={{ margin: "4px 0 0 0", fontStyle: "italic", color: "#a5b9c0", fontSize: "10px" }}>
                  Note: {item.note}
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="modal-footer">
          <button className="outline" onClick={onClose}>CLOSE</button>
        </div>
      </div>
    </div>
  );
}
