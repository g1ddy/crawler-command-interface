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
    <div className="modal-content">
      <div className="modal-header">
        <div>
          <p className="eyebrow">COUNTDOWN ESTIMATE &amp; PROVENANCE</p>
          <h1>{presentation.heading}</h1>
        </div>
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close countdown evidence"
        >
          ✕
        </button>
      </div>

      <section className="modal-section">
        <p className="reference-reading">
          <strong>COUNTDOWN DISPLAY:</strong> {presentation.formattedLabel}
        </p>
        <div className="modal-kv-grid">
          <div>
            LIFECYCLE STATUS: <strong>{presentation.lifecycleStatusUpper}</strong>
          </div>
          <div>
            READING TYPE: <strong>{presentation.statusUpper}</strong>
          </div>
          <div>
            CALCULATION BASIS: <strong>{presentation.basis}</strong>
          </div>
          <div>
            CONFIDENCE LEVEL: <strong>{presentation.confidence}</strong>
          </div>
          <div>
            RAW REMAINING SECONDS: <strong>{presentation.rawRemainingLabel}</strong>
          </div>
          <div>
            ACTIVATION OFFSET: <strong>{presentation.activationOffsetLabel}</strong>
          </div>
        </div>
        {presentation.note && (
          <p className="reference-note">Note: {presentation.note}</p>
        )}
      </section>

      <p className="eyebrow">
        COUNTDOWN REFERENCE POINTS ({presentation.references.length})
      </p>
      <div className="reference-list">
        {presentation.references.map((reference) => (
          <div key={reference.sequence} className="reference-card">
            <div className="reference-card-header">
              <strong>{reference.headerLabel}</strong>
              <button
                type="button"
                className="link"
                onClick={() => {
                  onNavigateToSequence(reference.sequence);
                  onClose();
                }}
              >
                JUMP TO SEQ #{reference.sequence} ➔
              </button>
            </div>
            <p className="reference-reading">{reference.readingLabel}</p>
            {reference.note && <p className="reference-note">{reference.note}</p>}
            {reference.evidenceSummaries.length > 0 && (
              <div className="reference-evidence">
                {reference.evidenceSummaries.map((summary, evidenceIndex) => (
                  <span key={`${reference.sequence}-${evidenceIndex}`}>
                    Evidence: {summary}
                  </span>
                ))}
              </div>
            )}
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
