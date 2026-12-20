"use client";
import React, { useMemo } from "react";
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

  const content = (
    <Panel title="FLOOR RULES & DIRECTIVES">
      <p className="history-disclaimer" style={{ fontSize: "10px", color: "#8fa1aa", marginBottom: "12px" }}>
        HISTORICAL CHANGE LOG · Entries are source-recorded changes only; current, superseded, or revoked status is not inferred.
      </p>
      <div className="log">
        {presentation.entries.length > 0 ? (
          presentation.entries.map((entry) => (
            <article key={entry.sequence} className="typed-log-entry">
              <header>
                <SequenceBadge kind="rule-changed" />
                <button
                  onClick={() => {
                    onNavigateToSequence(entry.sequence);
                    if (onClose) onClose();
                  }}
                  title="Click to jump timeline sequence"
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
          <p style={{ fontSize: "11px", color: "#8fa1aa" }}>
            {presentation.emptyMessage}
          </p>
        )}
      </div>
    </Panel>
  );

  if (!isModal) {
    return content;
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "680px", maxHeight: "85vh", overflowY: "auto" }}>
        <div className="modal-header" style={{ marginBottom: "12px" }}>
          <div>
            <p className="eyebrow">FLOOR DIRECTIVES & CONSTRAINTS</p>
            <h2>FLOOR RULES</h2>
          </div>
          {onClose && <button className="close-btn" onClick={onClose}>✕</button>}
        </div>
        {content}
        <div className="modal-footer" style={{ marginTop: "12px" }}>
          <button className="outline" onClick={onClose}>CLOSE</button>
        </div>
      </div>
    </div>
  );
}
