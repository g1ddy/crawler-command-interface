import type {
  CountdownReference,
  ProjectedCountdownState,
  ProjectedEquipmentObservation,
  ProjectedItemObservation,
  ProjectedObservationsState,
  ProjectedObservationValue,
  TimelineEvidence,
  TimelineSource,
} from "../../../../app/domain/types.ts";
import { formatCountdownDuration } from "../../../../app/domain/countdowns.ts";
import {
  formatProjectedObservationValue,
  projectedObservationSemantics,
} from "../../../../app/domain/observations.ts";
import type { PresentationSemantics, PresentationTone } from "../../../presentation/semantic/public.ts";

export type EvidenceState = "current" | "last-known" | "estimated" | "causal-only" | "unknown";
export type EvidenceGlanceMarker = "●" | "◷" | "≈" | "◆" | "?";
export type DisplayAuthority = "causal" | "observation";

export function evidenceGlanceMarker(state: EvidenceState): EvidenceGlanceMarker {
  switch (state) {
    case "current":
      return "●";
    case "last-known":
      return "◷";
    case "estimated":
      return "≈";
    case "causal-only":
      return "◆";
    case "unknown":
      return "?";
  }
}

export interface EvidencePresentation {
  state: EvidenceState;
  label: string;
  badgeLabel: string;
  sourceSequence?: number;
  sourceSequences?: [number, number];
  referenceObservationIds: string[];
  inspectable: boolean;
}

/**
 * Selects the authoritative display value for domain vitals/stats.
 * An event-derived causal value is authoritative even when it happens to equal
 * an initial/default value. Otherwise a source-backed observation supplies the
 * displayed telemetry when one is available.
 */
export function selectDisplayedReading<T extends number | string | undefined | null>(
  causalValue: T,
  observationValue: T,
  causalSequence?: number
): T {
  const hasObservation = observationValue !== undefined && observationValue !== null;

  if (hasObservation && causalSequence === undefined) {
    return observationValue;
  }
  return causalValue ?? observationValue;
}

export function displayedReadingAuthority(
  causalValue: unknown,
  observationValue: unknown,
  causalSequence?: number
): DisplayAuthority {
  const hasObservation = observationValue !== undefined && observationValue !== null;
  const hasCausalValue = causalValue !== undefined && causalValue !== null;
  return hasObservation && (!hasCausalValue || causalSequence === undefined) ? "observation" : "causal";
}

function deriveObservationPresentation(
  observation: ProjectedObservationValue | ProjectedItemObservation | ProjectedEquipmentObservation,
  selectedSequence?: number
): EvidencePresentation {
  const referenceObservationIds = observation.referenceObservationIds || [];
  if ("status" in observation && observation.status === "estimated") {
    const sourceSequences = "sourceSequences" in observation ? observation.sourceSequences : undefined;
    return {
      state: "estimated",
      label: "Estimated",
      badgeLabel: "📡 ESTIMATED",
      sourceSequences,
      referenceObservationIds,
      inspectable: true,
    };
  }

  const sourceSequence = observation.sequence;
  const isLastKnown =
    selectedSequence !== undefined &&
    sourceSequence !== undefined &&
    sourceSequence < selectedSequence;

  if (isLastKnown) {
    return {
      state: "last-known",
      label: `Last known · sequence ${sourceSequence}`,
      badgeLabel: `LAST KNOWN · SEQ ${sourceSequence}`,
      sourceSequence,
      referenceObservationIds,
      inspectable: true,
    };
  }

  return {
    state: "current",
    label: "Observed",
    badgeLabel: "SOURCE",
    sourceSequence,
    referenceObservationIds,
    inspectable: true,
  };
}

export function deriveCountdownEvidencePresentation(
  countdown?: { status: "stated" | "estimated"; isStale: boolean; referencePoints: CountdownReference[] } | null
): EvidencePresentation {
  if (!countdown) {
    return {
      state: "unknown",
      label: "Unknown",
      badgeLabel: "— ABSENT",
      referenceObservationIds: [],
      inspectable: false,
    };
  }

  const referenceObservationIds: string[] = [];

  if (countdown.status === "estimated") {
    return {
      state: "estimated",
      label: "Estimated",
      badgeLabel: "📡 ESTIMATED",
      referenceObservationIds,
      inspectable: true,
    };
  }

  if (countdown.isStale) {
    const lastRefSequence = countdown.referencePoints[countdown.referencePoints.length - 1]?.sequence;
    return {
      state: "last-known",
      label: lastRefSequence !== undefined ? `Last known · sequence ${lastRefSequence}` : "Last known",
      badgeLabel: lastRefSequence !== undefined ? `LAST KNOWN · SEQ ${lastRefSequence}` : "LAST KNOWN",
      referenceObservationIds,
      inspectable: true,
    };
  }

  return {
    state: "current",
    label: "Observed",
    badgeLabel: "SOURCE",
    referenceObservationIds,
    inspectable: true,
  };
}

export function deriveEvidencePresentation(
  observation?: ProjectedObservationValue | ProjectedItemObservation | ProjectedEquipmentObservation | null,
  selectedSequence?: number,
  causalValue?: unknown,
  displayAuthority: DisplayAuthority = observation ? "observation" : "causal"
): EvidencePresentation {
  if (displayAuthority === "causal" && causalValue !== undefined && causalValue !== null) {
    const observed = observation ? deriveObservationPresentation(observation, selectedSequence) : null;
    return {
      state: "causal-only",
      label: observed ? `Causal state · ${observed.label.toLowerCase()}` : "Causal state",
      badgeLabel: "CAUSAL",
      ...(observed?.sourceSequence !== undefined ? { sourceSequence: observed.sourceSequence } : {}),
      ...(observed?.sourceSequences !== undefined ? { sourceSequences: observed.sourceSequences } : {}),
      referenceObservationIds: observed?.referenceObservationIds ?? [],
      inspectable: Boolean(observed),
    };
  }

  if (observation) return deriveObservationPresentation(observation, selectedSequence);

  return {
    state: "unknown",
    label: "Unknown",
    badgeLabel: "— ABSENT",
    referenceObservationIds: [],
    inspectable: false,
  };
}

export function evidenceConfidenceLabel(evidence: TimelineEvidence): string {
  return (evidence.confidence ?? "confirmed").toUpperCase();
}

export function formatEvidenceLocator(evidence: TimelineEvidence): string {
  if (!evidence.locator) return "No specific locator";

  const parts = [
    evidence.locator.book !== undefined ? `Book ${evidence.locator.book}` : null,
    evidence.locator.chapter !== undefined ? `Chapter ${evidence.locator.chapter}` : null,
    evidence.locator.floor !== undefined ? `Floor ${evidence.locator.floor}` : null,
    evidence.locator.section ?? null,
    evidence.locator.timestamp ? `@ ${evidence.locator.timestamp}` : null,
  ].filter((part): part is string => Boolean(part));

  return parts.length > 0 ? parts.join(" · ") : "No specific locator";
}

export function evidenceSummary(evidence: TimelineEvidence): string {
  const locator = formatEvidenceLocator(evidence);
  const locatorSuffix = locator === "No specific locator" ? "" : ` · ${locator}`;
  return `${evidence.sourceId}${locatorSuffix} [${evidenceConfidenceLabel(evidence)}]`;
}

export function firstCountdownEvidenceSummary(referencePoints: CountdownReference[]): string {
  const evidence = referencePoints.flatMap((reference) => reference.evidence ?? [])[0];
  return evidence ? evidenceSummary(evidence) : "not sourced at this sequence";
}

/**
 * Maps an EvidencePresentation snapshot into renderer-neutral HUD presentation semantics.
 * Note on "causal-only": deriveEvidencePresentation emits "causal-only" strictly when
 * causalValue !== undefined && causalValue !== null. Therefore, "causal-only" carries the
 * invariant that a causal value is established (status: "present"), with causal authority
 * and without asserting an implied temporal position (temporal remains undefined).
 */
export function mapEvidenceToSemantics(
  evidence: EvidencePresentation
): PresentationSemantics {
  const inspectable = evidence.inspectable;
  const provenance = { inspectable };
  const affordance = inspectable ? "inspect" : "none";

  switch (evidence.state) {
    case "current":
      return {
        status: "present",
        temporal: "current",
        authority: "observed",
        affordance,
        provenance,
      };
    case "last-known":
      return {
        status: "present",
        temporal: "last-known",
        authority: "observed",
        affordance,
        provenance,
      };
    case "estimated":
      return {
        status: "present",
        temporal: "current",
        authority: "estimated",
        affordance,
        provenance,
      };
    case "causal-only":
      return {
        status: "present",
        authority: "causal",
        affordance,
        provenance,
      };
    case "unknown":
      return {
        status: "unknown",
        affordance: "none",
        provenance: { inspectable: false },
      };
  }
}

export interface DerivedCountdownReferencePointView {
  sequence: number;
  headerLabel: string;
  readingLabel: string;
  note?: string;
  evidenceSummaries: string[];
}

export interface DerivedCountdownEvidenceModalPresentation {
  heading: string;
  formattedLabel: string;
  lifecycleStatusUpper: string;
  statusUpper: string;
  basis: string;
  confidence: string;
  rawRemainingLabel: string;
  activationOffsetLabel: string;
  note?: string;
  references: DerivedCountdownReferencePointView[];
}

export function deriveCountdownEvidenceModalPresentation(
  countdown: ProjectedCountdownState,
): DerivedCountdownEvidenceModalPresentation {
  const references: DerivedCountdownReferencePointView[] = countdown.referencePoints.map(
    (reference, index) => {
      const refStatus =
        reference.activationOffset !== undefined && reference.activationOffset < 0
          ? "scheduled"
          : "active";
      const formatted = formatCountdownDuration(
        reference.remainingSeconds,
        reference.activationOffset,
        refStatus,
      );
      const offsetSuffix =
        reference.activationOffset !== undefined ? `, offset: ${reference.activationOffset}s` : "";
      return {
        sequence: reference.sequence,
        headerLabel: `Reference #${index + 1}: Sequence #${reference.sequence}`,
        readingLabel: `Stated Reading: ${formatted} (${reference.remainingSeconds.toLocaleString()}s remaining${offsetSuffix})`,
        note: reference.note,
        evidenceSummaries: reference.evidence.map((evidence) => evidenceSummary(evidence)),
      };
    },
  );

  return {
    heading: `${countdown.title.toUpperCase()} (FLOOR ${countdown.floor})`,
    formattedLabel: countdown.formattedLabel,
    lifecycleStatusUpper: countdown.lifecycleStatus.toUpperCase(),
    statusUpper: countdown.status.toUpperCase(),
    basis: countdown.basis,
    confidence: countdown.confidence,
    rawRemainingLabel: `${countdown.remainingSeconds.toLocaleString()}s`,
    activationOffsetLabel:
      countdown.activationOffset !== undefined ? `${countdown.activationOffset}s` : "N/A",
    note: countdown.note,
    references,
  };
}

export interface DerivedTelemetryInspectorEvidenceItem {
  sourceTitle: string;
  confidenceLabel: string;
  locator: string;
  note?: string;
}

export interface DerivedTelemetryInspectorPresentation {
  keyLabel: string;
  statusLabel: string;
  statusTone: PresentationTone;
  basis: string;
  valueLabel: string;
  valueKindLabel: string;
  referenceObservationIds: string[];
  evidenceItems: DerivedTelemetryInspectorEvidenceItem[];
}

export function deriveTelemetryInspectorPresentation(
  observation: ProjectedObservationValue | ProjectedItemObservation | ProjectedEquipmentObservation,
  sources: TimelineSource[] = [],
): DerivedTelemetryInspectorPresentation {
  const isNumeric = "key" in observation;
  const isItem = "itemInstanceId" in observation && "present" in observation;
  const keyLabel = isNumeric
    ? (observation as ProjectedObservationValue).key
    : isItem
      ? `Inventory Item ${(observation as ProjectedItemObservation).itemInstanceId}`
      : `Equipment Slot ${(observation as ProjectedEquipmentObservation).slot}`;
  const semantics = isNumeric
    ? projectedObservationSemantics(observation as ProjectedObservationValue)
    : observation.status === "stated"
      ? "Exact Fact"
      : "Estimated / Interpolated";

  const valueKindLabel = isNumeric
    ? "OBSERVED VALUE"
    : isItem
      ? "ITEM PRESENCE"
      : "EQUIPPED INSTANCE";

  const valueLabel = isNumeric
    ? formatProjectedObservationValue(observation as ProjectedObservationValue)
    : isItem
      ? (observation as ProjectedItemObservation).present
        ? "PRESENT"
        : "ABSENT"
      : (observation as ProjectedEquipmentObservation).itemInstanceId || "EMPTY";

  const sourceMap = new Map(sources.map((source) => [source.id, source.title]));
  const evidenceItems: DerivedTelemetryInspectorEvidenceItem[] = observation.evidence.map(
    (evidence) => ({
      sourceTitle: sourceMap.get(evidence.sourceId) ?? evidence.sourceId,
      confidenceLabel: evidenceConfidenceLabel(evidence),
      locator: formatEvidenceLocator(evidence),
      note: evidence.note,
    }),
  );

  return {
    keyLabel,
    statusLabel: `${observation.status.toUpperCase()} (${semantics})`,
    statusTone: observation.status === "stated" ? "positive" : "warning",
    basis: observation.basis,
    valueLabel,
    valueKindLabel,
    referenceObservationIds: observation.referenceObservationIds,
    evidenceItems,
  };
}

export interface DerivedTimelineEvidenceRow {
  key: string;
  label: string;
  valueText: string;
  observation: ProjectedObservationValue | ProjectedItemObservation | ProjectedEquipmentObservation;
}

export interface DerivedTimelineEvidencePresentation {
  conditionAndAttributes: DerivedTimelineEvidenceRow[];
  xpAndBroadcast: DerivedTimelineEvidenceRow[];
  floorMetrics: DerivedTimelineEvidenceRow[];
  inventoryAndEquipment: DerivedTimelineEvidenceRow[];
}

export function deriveTimelineEvidencePresentation(
  observations: ProjectedObservationsState,
): DerivedTimelineEvidencePresentation {
  const conditionAndAttributes: DerivedTimelineEvidenceRow[] = [
    ...Object.entries(observations.condition).map(([key, value]) => ({
      key: `condition-${key}`,
      label: `Condition.${key}`,
      valueText: value.value.toLocaleString(),
      observation: value,
    })),
    ...Object.entries(observations.attributes).map(([key, value]) => ({
      key: `attribute-${key}`,
      label: `Attribute.${key}`,
      valueText: value.value.toLocaleString(),
      observation: value,
    })),
  ];

  const xpAndBroadcast: DerivedTimelineEvidenceRow[] = [
    ...Object.entries(observations.xpProgress).map(([key, value]) => ({
      key: `xp-${key}`,
      label: `XP.${key}`,
      valueText: value.value.toLocaleString(),
      observation: value,
    })),
    ...Object.entries(observations.broadcast).map(([key, value]) => ({
      key: `broadcast-${key}`,
      label: `Broadcast.${key}`,
      valueText: value.value.toLocaleString(),
      observation: value,
    })),
  ];

  const floorMetrics: DerivedTimelineEvidenceRow[] = Object.entries(observations.floor).map(
    ([key, value]) => ({
      key: `floor-${key}`,
      label: key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase()),
      valueText: formatProjectedObservationValue(value),
      observation: value,
    }),
  );

  const inventoryAndEquipment: DerivedTimelineEvidenceRow[] = [
    ...Object.values(observations.inventory).map((value) => ({
      key: `inventory-${value.itemInstanceId}`,
      label: `Inventory.${value.itemInstanceId}`,
      valueText: value.present === false ? "ABSENT" : "PRESENT",
      observation: value,
    })),
    ...Object.values(observations.equipment).map((value) => ({
      key: `equipment-${value.slot}`,
      label: `Equipment.${value.slot}`,
      valueText: value.itemInstanceId || "EMPTY",
      observation: value,
    })),
  ];

  return {
    conditionAndAttributes,
    xpAndBroadcast,
    floorMetrics,
    inventoryAndEquipment,
  };
}
