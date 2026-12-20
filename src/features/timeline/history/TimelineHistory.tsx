"use client";
import { useMemo } from "react";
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

  const body = (
    <>
      <p className="muted-note">
        Browse reverse-chronological typed narrative events and system logs at or before Sequence #{sequence}.
      </p>
      <div className="log">
        {presentation.entries.map((entry) => (
          <article
            key={entry.sequence}
            className={`typed-log-entry ${entry.isTerminal ? "terminal" : ""}`}
          >
            <button
              type="button"
              className="typed-log-button"
              onClick={() => {
                onNavigateToSequence(entry.sequence);
                onClose?.();
              }}
            >
              <header>
                <SequenceBadge kind={entry.kind} />
                <span className="tabular-nums">SEQ #{entry.sequence}</span>
              </header>
              <strong>{entry.summary}</strong>
              {entry.entitiesLabel && <p>{entry.entitiesLabel}</p>}
              <p>{entry.positionLabel}</p>
              {entry.sources.map((source) => (
                <small key={source.key}>{source.label}</small>
              ))}
            </button>
          </article>
        ))}

        <details className="generic-logs-details">
          <summary className="generic-logs-summary">
            GENERIC SYSTEM EVENTS ({presentation.genericLogs.length})
          </summary>
          <div className="generic-logs-list">
            {presentation.genericLogs.map((log) => (
              <button
                key={log.sequence}
                type="button"
                className="generic-log-btn"
                onClick={() => {
                  onNavigateToSequence(log.sequence);
                  onClose?.();
                }}
              >
                <span className="generic-log-seq">SEQ #{log.sequence}</span>{" "}
                {log.timestamp ? `[${log.timestamp}] ` : ""}
                {log.message}
              </button>
            ))}
          </div>
        </details>
      </div>
    </>
  );

  if (!isModal) {
    return <Panel title="TIMELINE STORY & EVENT HISTORY">{body}</Panel>;
  }

  return (
    <div className="modal-content modal-content--wide">
      <div className="modal-header">
        <div>
          <p className="eyebrow">TIMELINE HISTORY FEED</p>
          <h1>EVENT &amp; NARRATIVE LOG</h1>
        </div>
        {onClose && (
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close timeline history"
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
