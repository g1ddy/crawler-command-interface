"use client";
import type {
  ProjectedEquipmentObservation,
  ProjectedItemObservation,
  ProjectedObservationValue,
} from "../../../../app/domain/types";
import { deriveEvidencePresentation, type DisplayAuthority } from "./evidencePresentation";

export function TelemetryBadge({
  observation,
  causalValue,
  displayAuthority,
  selectedSequence,
  onClick,
  inline = true,
}: {
  observation?: ProjectedObservationValue | ProjectedItemObservation | ProjectedEquipmentObservation | null;
  causalValue?: unknown;
  displayAuthority?: DisplayAuthority;
  selectedSequence?: number;
  onClick?: () => void;
  inline?: boolean;
}) {
  const descriptor = deriveEvidencePresentation(observation, selectedSequence, causalValue, displayAuthority);
  const isInteractive = Boolean(onClick && descriptor.inspectable);
  const className = [
    "telemetry-pill",
    descriptor.state,
    inline ? "" : "telemetry-pill--block",
    isInteractive ? "telemetry-pill--interactive" : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (isInteractive) {
    return (
      <button
        type="button"
        className={className}
        data-evidence-state={descriptor.state}
        aria-label={`${descriptor.badgeLabel} — inspect source evidence (${descriptor.label})`}
        onClick={(event) => {
          event.stopPropagation();
          onClick?.();
        }}
      >
        {descriptor.badgeLabel}
      </button>
    );
  }

  return (
    <span
      className={className}
      data-evidence-state={descriptor.state}
    >
      {descriptor.badgeLabel}
    </span>
  );
}
