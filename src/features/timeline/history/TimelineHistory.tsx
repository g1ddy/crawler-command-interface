"use client";
import React, { useMemo } from "react";
import type { CrawlerEvent, TimelineSource } from "../../../../app/domain/types";
import { SequenceBadge } from "../SequenceBadge";
import { Panel } from "../../../shared/ui/Panel";
import {
  deriveTimelineHistoryPresentation,
  type TimelineRecentLog,
} from "./history-presentation";

interface TimelineHistoryProps {
  events: CrawlerEvent[];
  sequence: number;
  selectedFloorOrdinal: number | "all";
  recentLogs: TimelineRecentLog[];
  sources: TimelineSource[];
  onNavigateToSequence: (seq: number) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export function TimelineHistory({
  events,
  sequence,
  selectedFloorOrdinal,
  recentLogs,
  sources,
  onNavigateToSequence,
  onClose,
  isModal = false,
}: TimelineHistoryProps) {
  const presentation = useMemo(
    () =>
      deriveTimelineHistoryPresentation({
        events,
        sequence,
        selectedFloorOrdinal,
        recentLogs,
        sources,
      }),
    [events, sequence, selectedFloorOrdinal, recentLogs, sources],
  );

  const content = (
    <Panel title="TIMELINE STORY & EVENT HISTORY">
      <p style={{ fontSize: "11px", color: "#8fa1aa", marginBottom: "12px" }}>
        Browse reverse-chronological typed narrative events and system logs at or before Sequence #{sequence}.
      </p>
      <div className="log">
        {presentation.entries.map((entry) => (
          <article
            key={entry.sequence}
            className={`typed-log-entry ${entry.isTerminal ? "terminal" : ""}`}
            tabIndex={0}
            role="button"
            onClick={() => {
              onNavigateToSequence(entry.sequence);
              if (onClose) onClose();
            }}
            onKeyDown={(key) => {
              if (key.key === "Enter" || key.key === " ") {
                onNavigateToSequence(entry.sequence);
                if (onClose) onClose();
              }
            }}
          >
            <header>
              <SequenceBadge kind={entry.kind} />
              <span>SEQ #{entry.sequence}</span>
            </header>
            <strong>{entry.summary}</strong>
            {entry.entitiesLabel && <p>{entry.entitiesLabel}</p>}
            <p>{entry.positionLabel}</p>
            {entry.sources.map((source) => (
              <small key={source.key}>{source.label}</small>
            ))}
          </article>
        ))}

        <details style={{ marginTop: "12px" }}>
          <summary style={{ cursor: "pointer", fontSize: "11px", color: "#8ca8b3", fontWeight: "bold" }}>
            GENERIC SYSTEM EVENTS ({presentation.genericLogs.length})
          </summary>
          <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
            {presentation.genericLogs.map((log) => (
              <p
                key={log.sequence}
                style={{ cursor: "pointer", fontSize: "10px", margin: 0, color: "#8ca8b3" }}
                onClick={() => {
                  onNavigateToSequence(log.sequence);
                  if (onClose) onClose();
                }}
              >
                <span style={{ color: "#1bd9ff", fontWeight: "bold" }}>SEQ #{log.sequence}</span>{" "}
                {log.timestamp ? `[${log.timestamp}] ` : ""}
                {log.message}
              </p>
            ))}
          </div>
        </details>
      </div>
    </Panel>
  );

  if (!isModal) {
    return content;
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "720px", maxHeight: "85vh", overflowY: "auto" }}>
        <div className="modal-header" style={{ marginBottom: "12px" }}>
          <div>
            <p className="eyebrow">TIMELINE HISTORY FEED</p>
            <h2>EVENT & NARRATIVE LOG</h2>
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
