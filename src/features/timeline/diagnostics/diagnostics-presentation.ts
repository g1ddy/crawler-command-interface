import {
  getEventNarrativeKind,
  getNarrativePresentation,
} from "../../../../app/domain/narrative-presentation.ts";
import type {
  CrawlerEvent,
  EventCategory,
  TimelineObservation,
} from "../../../../app/domain/types.ts";

export type TimelineFeedMode = "all" | "events-only" | "telemetry-only";
export type TimelineSemanticFilter = "all" | "rules" | "broadcasts" | "encounters" | "floor-transitions";

export interface DerivedEventMarker {
  event: CrawlerEvent;
  percent: number;
  className: string;
  ariaLabel: string;
}

export interface DerivedObservationMarker {
  observation: TimelineObservation;
  percent: number;
  className: string;
  title: string;
}

export function deriveTimelineDiagnosticsPresentation({
  events,
  observations,
  selectedSequence,
  minSequence,
  maxSequence,
  filterCategory,
  feedMode,
  semanticFilter,
  showObservationMarkers,
}: {
  events: CrawlerEvent[];
  observations: TimelineObservation[];
  selectedSequence: number;
  minSequence: number;
  maxSequence: number;
  filterCategory: EventCategory | "all";
  feedMode: TimelineFeedMode;
  semanticFilter: TimelineSemanticFilter;
  showObservationMarkers: boolean;
}): {
  eventMarkers: DerivedEventMarker[];
  observationMarkers: DerivedObservationMarker[];
} {
  const span = maxSequence - minSequence || 1;

  const filteredEvents =
    feedMode === "telemetry-only"
      ? []
      : events.filter((event) => {
          if (filterCategory !== "all" && event.category !== filterCategory) return false;
          if (semanticFilter === "all") return true;
          const narrativeKind = getEventNarrativeKind(event);
          return (
            narrativeKind !== undefined &&
            getNarrativePresentation(narrativeKind).group === semanticFilter
          );
        });

  const eventMarkers: DerivedEventMarker[] = filteredEvents.map((event) => {
    const pct = ((event.sequence - minSequence) / span) * 100;
    const narrativeKind = getEventNarrativeKind(event);
    const narrativePresentation = narrativeKind ? getNarrativePresentation(narrativeKind) : null;
    const typedClass = narrativePresentation
      ? `typed-marker marker-${narrativePresentation.group} ${narrativePresentation.terminal ? "terminal" : ""}`
      : "";
    return {
      event,
      percent: pct,
      className: `marker marker-${event.category} ${typedClass} ${event.sequence === selectedSequence ? "active" : ""}`,
      ariaLabel: narrativePresentation
        ? `${narrativePresentation.accessibleLabel}: ${event.summary}`
        : event.summary,
    };
  });

  const filteredObservations =
    showObservationMarkers && feedMode !== "events-only" ? observations : [];

  const observationMarkers: DerivedObservationMarker[] = filteredObservations.map((observation) => {
    const pct = ((observation.sequence - minSequence) / span) * 100;
    return {
      observation,
      percent: pct,
      className: `marker obs-marker ${observation.sequence === selectedSequence ? "active" : ""}`,
      title: `[Sourced Telemetry · Seq #${observation.sequence}] ${observation.kind}`,
    };
  });

  return {
    eventMarkers,
    observationMarkers,
  };
}
