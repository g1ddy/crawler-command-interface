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

  return (
    <div className="modal-content">
      <div className="modal-header">
        <div>
          <p className="eyebrow">TELEMETRY OBSERVATION &amp; PROVENANCE</p>
          <h1>{presentation.keyLabel}</h1>
        </div>
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close telemetry inspector"
        >
          ✕
        </button>
      </div>

      <section className="modal-section">
        <div className="modal-kv-grid">
          <div>
            <span>STATUS:</span>{" "}
            <strong className="tone-text" data-tone={presentation.statusTone}>
              {presentation.statusLabel}
            </strong>
          </div>
          <div>
            <span>CALCULATION BASIS:</span>{" "}
            <strong>{presentation.basis}</strong>
          </div>
          <div>
            <span>{presentation.valueKindLabel}:</span>{" "}
            <strong>{presentation.valueLabel}</strong>
          </div>
        </div>
      </section>

      <p className="eyebrow">
        ANCHOR OBSERVATIONS &amp; PROVENANCE ({presentation.referenceObservationIds.length})
      </p>
      <div className="reference-list">
        {presentation.referenceObservationIds.map((id) => (
          <div key={id} className="reference-card">
            <span>
              <strong>Observation ID:</strong>{" "}
              <span className="reference-reading">{id}</span>
            </span>
          </div>
        ))}
      </div>

      <p className="eyebrow">
        CITED EVIDENCE &amp; LOCATORS ({presentation.evidenceItems.length})
      </p>
      <div className="reference-list">
        {presentation.evidenceItems.map((item, index) => (
          <div key={index} className="reference-card">
            <div className="reference-card-header">
              <strong>{item.sourceTitle}</strong>
              <span className="tag">{item.confidenceLabel}</span>
            </div>
            <p className="reference-evidence">
              Locator: <span className="tone-text" data-tone="warning">{item.locator}</span>
            </p>
            {item.note && <p className="reference-note">Note: {item.note}</p>}
          </div>
        ))}
      </div>

      <div className="modal-footer">
        <button type="button" className="outline" onClick={onClose}>
          CLOSE
        </button>
      </div>
    </div>
  );
}
