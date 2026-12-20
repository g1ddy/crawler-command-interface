import { useMemo } from "react";
import type { ProjectedCountdownState } from "../../../../app/domain/types";
import { deriveCountdownEvidenceModalPresentation } from "./evidencePresentation";

export function CountdownEvidenceModal({
  countdown,
  onClose,
  onNavigateToSequence,
}: {
  countdown: ProjectedCountdownState;
  onClose: () => void;
  onNavigateToSequence: (sequence: number) => void;
}) {
  const presentation = useMemo(
    () => deriveCountdownEvidenceModalPresentation(countdown),
    [countdown],
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(event) => event.stopPropagation()} style={{ maxWidth: "600px" }}>
        <div className="modal-header">
          <div>
            <p className="eyebrow">COUNTDOWN ESTIMATE &amp; PROVENANCE</p>
            <h2>{presentation.heading}</h2>
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div style={{ background: "#06131c", padding: "12px", border: "1px solid #1f4252", borderRadius: "4px", marginBottom: "12px" }}>
          <p style={{ margin: "0 0 6px 0", fontSize: "14px", color: "#ffb74d" }}>
            <strong>COUNTDOWN DISPLAY:</strong> {presentation.formattedLabel}
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", fontSize: "11px", color: "#a4b7bf" }}>
            <div>LIFECYCLE STATUS: <strong style={{ color: "#fff" }}>{presentation.lifecycleStatusUpper}</strong></div>
            <div>READING TYPE: <strong style={{ color: "#fff" }}>{presentation.statusUpper}</strong></div>
            <div>CALCULATION BASIS: <strong style={{ color: "#fff" }}>{presentation.basis}</strong></div>
            <div>CONFIDENCE LEVEL: <strong style={{ color: "#fff" }}>{presentation.confidence}</strong></div>
            <div>RAW REMAINING SECONDS: <strong style={{ color: "#fff" }}>{presentation.rawRemainingLabel}</strong></div>
            <div>ACTIVATION OFFSET: <strong style={{ color: "#fff" }}>{presentation.activationOffsetLabel}</strong></div>
          </div>
          {presentation.note && (
            <p style={{ margin: "8px 0 0 0", fontSize: "10px", color: "#88a3b0", fontStyle: "italic" }}>
              Note: {presentation.note}
            </p>
          )}
        </div>
        <p className="eyebrow" style={{ marginTop: "10px" }}>
          COUNTDOWN REFERENCE POINTS ({presentation.references.length})
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
          {presentation.references.map((reference) => (
            <div
              key={reference.sequence}
              style={{ background: "#091924", border: "1px solid #1d3e4e", borderRadius: "4px", padding: "8px 12px", fontSize: "11px" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>{reference.headerLabel}</strong>
                <button
                  className="link"
                  onClick={() => {
                    onNavigateToSequence(reference.sequence);
                    onClose();
                  }}
                >
                  JUMP TO SEQ #{reference.sequence} ➔
                </button>
              </div>
              <p style={{ margin: "4px 0", color: "#68d4f0" }}>{reference.readingLabel}</p>
              {reference.note && (
                <p style={{ margin: "2px 0", fontSize: "10px", color: "#9db8c7" }}>{reference.note}</p>
              )}
              {reference.evidenceSummaries.length > 0 && (
                <div style={{ marginTop: "4px", display: "grid", gap: "2px", fontSize: "9px", color: "#6e8a99" }}>
                  {reference.evidenceSummaries.map((summary, evidenceIndex) => (
                    <span key={`${reference.sequence}-${evidenceIndex}`}>Evidence: {summary}</span>
                  ))}
                </div>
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
