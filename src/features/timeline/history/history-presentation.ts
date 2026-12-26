import {
  formatSequencePosition,
  getEventNarrativeKind,
  narrativeEventsAtOrBefore,
} from "../../../../app/domain/narrative-presentation.ts";
import type { CrawlerEvent, TimelineSource } from "../../../../app/domain/types.ts";

export interface TimelineRecentLog {
  sequence: number;
  timestamp: string;
  message: string;
  category: string;
}

export interface DerivedTimelineHistoryEntry {
  sequence: number;
  kind: string;
  isTerminal: boolean;
  summary: string;
  entitiesLabel?: string;
  positionLabel: string;
  sources: { key: string; label: string }[];
}

export interface DerivedTimelineHistoryPresentation {
  entries: DerivedTimelineHistoryEntry[];
  genericLogs: TimelineRecentLog[];
}

export function deriveTimelineHistoryPresentation({
  events,
  sequence,
  selectedFloorOrdinal,
  recentLogs,
  sources,
}: {
  events: CrawlerEvent[];
  sequence: number;
  selectedFloorOrdinal: number | "all";
  recentLogs: TimelineRecentLog[];
  sources: TimelineSource[];
}): DerivedTimelineHistoryPresentation {
  const narrativeEvents = narrativeEventsAtOrBefore(events, sequence, selectedFloorOrdinal);
  const sourceTitleMap = new Map(sources.map((source) => [source.id, source.title]));
  const narrativeSeqs = new Set(narrativeEvents.map((event) => event.sequence));

  const entries: DerivedTimelineHistoryEntry[] = narrativeEvents.toReversed().map((event) => {
    const evidenceList = Array.isArray(event.evidence) ? event.evidence : [];
    const entityList = Array.isArray(event.entities) ? (event.entities as string[]) : [];
    const eventKind = getEventNarrativeKind(event) ?? "other";

    return {
      sequence: event.sequence,
      kind: eventKind,
      isTerminal: eventKind === "floor-collapsed",
      summary: event.summary,
      entitiesLabel: entityList.length > 0 ? `Entities: ${entityList.join(", ")}` : undefined,
      positionLabel: formatSequencePosition(event.position, evidenceList),
      sources: evidenceList.map((evidence, index) => {
        const title = sourceTitleMap.get(evidence.sourceId) ?? evidence.sourceId;
        const sectionSuffix = evidence.locator?.section ? ` · ${evidence.locator.section}` : "";
        const confidence = (evidence.confidence ?? "sourced").toUpperCase();
        return {
          key: `${evidence.sourceId}-${index}`,
          label: `SOURCE: ${title}${sectionSuffix} · ${confidence}`,
        };
      }),
    };
  });

  const genericLogs = recentLogs.filter((log) => !narrativeSeqs.has(log.sequence));

  return {
    entries,
    genericLogs,
  };
}
