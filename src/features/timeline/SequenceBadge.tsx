"use client";
import React from "react";
import type { NarrativeEventKind } from "../../../app/domain/types";
import { deriveSequenceBadgePresentation } from "./narrative-badge-presentation";

export function SequenceBadge({ kind }: { kind: NarrativeEventKind | string | undefined }) {
  const presentation = deriveSequenceBadgePresentation(kind);
  return (
    <span
      className={presentation.className}
      aria-label={presentation.accessibleLabel}
      title={presentation.accessibleLabel}
    >
      {presentation.icon} {presentation.labelUpper}
    </span>
  );
}
