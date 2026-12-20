"use client";

import { useEffect, useRef } from "react";
import type {
  ReplayCommandCallbacks,
  ReplayPresentation,
} from "../../application/replay-presentation";
import { firstCountdownEvidenceSummary } from "../../features/timeline/public.ts";
import styles from "./TimelineControls.module.css";

export interface TimelineControlsProps {
  id?: string;
  open: boolean;
  model: ReplayPresentation;
  commands: ReplayCommandCallbacks;
  onClose?: () => void;
}

export function TimelineControls({
  id = "timeline-controls-panel",
  open,
  model,
  commands,
  onClose,
}: TimelineControlsProps) {
  const { scope, position } = model;
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Synchronize native [popover="auto"] state with React `open` prop
  useEffect(() => {
    const el = popoverRef.current;
    if (!el) return;

    if (open) {
      if (typeof el.showPopover === "function") {
        try {
          if (!el.matches(":popover-open")) el.showPopover();
        } catch {
          // Graceful fallback if already open
        }
      }
    } else if (typeof el.hidePopover === "function") {
      try {
        if (el.matches(":popover-open")) el.hidePopover();
      } catch {
        // Ignore if already closed
      }
    }
  }, [open]);

  // Sync light-dismiss and Esc closures back into React state
  useEffect(() => {
    const el = popoverRef.current;
    if (!el) return;
    const handleToggle = (event: Event) => {
      const toggleEvent = event as Event & { newState?: string };
      // Ignore stale queued "closed" toggle events that arrive after the popover has reopened.
      if (toggleEvent.newState === "closed" && !el.matches(":popover-open")) {
        onCloseRef.current?.();
      }
    };
    el.addEventListener("toggle", handleToggle);
    return () => el.removeEventListener("toggle", handleToggle);
  }, []);

  return (
    <div
      id={id}
      ref={popoverRef}
      className={styles.panel}
      role="region"
      aria-label="Timeline navigation panel"
      data-popover-open={open ? "true" : "false"}
      {...({ popover: "auto" } as Record<string, string>)}
    >
      <div className={styles.header}>
        <h2 className={styles.title}>TIMELINE UTILITIES</h2>
        {onClose && (
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close timeline controls"
          >
            ✕
          </button>
        )}
      </div>

      {/* Floor Navigation */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Floor Navigation</h3>
        <div className={styles.row}>
          <button
            type="button"
            className={styles.button}
            disabled={!model.commands.canSelectPreviousFloor}
            onClick={() =>
              scope.previousFloorOrdinal !== null &&
              commands.selectFloor(scope.previousFloorOrdinal)
            }
          >
            ◄ PREV FLOOR
          </button>

          <select
            className={styles.select}
            aria-label="Select floor context"
            value={scope.selectedFloorOrdinal}
            onChange={(e) =>
              commands.selectFloor(
                e.target.value === "all" ? "all" : Number(e.target.value),
              )
            }
          >
            {scope.availableFloors.map((floor) => (
              <option key={floor.id} value={floor.ordinal}>
                Floor {floor.ordinal}: {floor.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={styles.button}
            disabled={!model.commands.canSelectNextFloor}
            onClick={() =>
              scope.nextFloorOrdinal !== null &&
              commands.selectFloor(scope.nextFloorOrdinal)
            }
          >
            NEXT FLOOR ►
          </button>
        </div>
      </div>

      {/* Event Stepping */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Event Stepping</h3>
        <div className={styles.row}>
          <button
            type="button"
            className={styles.button}
            disabled={!model.commands.canStepPrevious}
            onClick={commands.stepPrevious}
          >
            ◄ PREV EVENT
          </button>
          <span className={styles.sequenceReadout}>
            SEQ #{position.selectedSequence}
          </span>
          <button
            type="button"
            className={styles.button}
            disabled={!model.commands.canStepNext}
            onClick={commands.stepNext}
          >
            NEXT EVENT ►
          </button>
        </div>
      </div>

      {/* Inspection Overlays */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Inspection &amp; Diagnostics</h3>
        <div className={styles.row}>
          {commands.openFloorRules && (
            <button
              type="button"
              className={styles.button}
              onClick={commands.openFloorRules}
            >
              📜 FLOOR RULES
            </button>
          )}
          {commands.openTimelineHistory && (
            <button
              type="button"
              className={styles.button}
              onClick={commands.openTimelineHistory}
            >
              📜 HISTORY
            </button>
          )}
          {commands.openTimelineEvidence && (
            <button
              type="button"
              className={styles.button}
              onClick={commands.openTimelineEvidence}
            >
              📡 TELEMETRY
            </button>
          )}
          {model.countdowns.activeCountdown && commands.openCountdownEvidence && (
            <button
              type="button"
              className={styles.button}
              onClick={commands.openCountdownEvidence}
            >
              ⏱ Collapse clock evidence
            </button>
          )}
        </div>
      </div>

      {/* Secondary Countdowns */}
      {model.countdowns.hasSecondaryCountdowns && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Secondary Countdowns</h3>
          {model.countdowns.secondaryCountdowns.map((countdown) => (
            <div className={styles.secondaryCountdown} key={countdown.id}>
              <span>
                {countdown.title.toUpperCase()}: {countdown.formattedTime}
              </span>
              <small>{countdown.target.replaceAll("-", " ").toUpperCase()}</small>
              <small>
                EVIDENCE: {firstCountdownEvidenceSummary(countdown.referencePoints)}
              </small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
