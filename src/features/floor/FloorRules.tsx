"use client";
import { useMemo } from "react";
import type { CrawlerEvent, TimelineSource } from "../../../app/domain/types";
import { SequenceBadge } from "../timeline/public.tsx";
import { Panel } from "../../shared/ui/Panel";
import { deriveFloorRulesPresentation } from "./floor-presentation";

interface FloorRulesProps {
  events: CrawlerEvent[];
  sequence: number;
  selectedFloorOrdinal: number | "all";
  sources: TimelineSource[];
  onNavigateToSequence: (seq: number) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export function FloorRules({
  events,
  sequence,
  selectedFloorOrdinal,
  sources,
  onNavigateToSequence,
  onClose,
  isModal = false,
}: FloorRulesProps) {
  const presentation = useMemo(
    () =>
      deriveFloorRulesPresentation({
        events,
        sequence,
        selectedFloorOrdinal,
        sources,
      }),
    [events, sequence, selectedFloorOrdinal, sources],
  );

  const body = (
    <>
      <p className="history-disclaimer">
        HISTORICAL CHANGE LOG · Entries are source-recorded changes only; current, superseded, or revoked status is not inferred.
      </p>
      <div className="log">
        {presentation.entries.length > 0 ? (
          presentation.entries.map((entry) => (
            <article key={entry.sequence} className="typed-log-entry">
              <header>
                <SequenceBadge kind="rule-changed" />
                <button
                  type="button"
                  className="seq-jump-btn"
                  onClick={() => {
                    onNavigateToSequence(entry.sequence);
                    onClose?.();
                  }}
                >
                  SEQ #{entry.sequence}
                </button>
              </header>
              <strong>{entry.summary}</strong>
              <p>{entry.positionLabel}</p>
              {entry.sources.map((source) => (
                <small key={source.key}>{source.label}</small>
              ))}
            </article>
          ))
        ) : (
          <p className="muted-note">{presentation.emptyMessage}</p>
        )}
      </div>
    </>
  );

  if (!isModal) {
    return <Panel title="FLOOR RULES & DIRECTIVES">{body}</Panel>;
  }

  return (
    <div className="modal-content modal-content--wide">
      <div className="modal-header">
        <div>
          <p className="eyebrow">FLOOR DIRECTIVES &amp; CONSTRAINTS</p>
          <h1>FLOOR RULES</h1>
        </div>
        {onClose && (
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close floor rules"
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
