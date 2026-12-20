import {
  formatSequencePosition,
  narrativeEventsAtOrBefore,
} from "../../../app/domain/narrative-presentation.ts";
import type { CrawlerEvent, TimelineSource } from "../../../app/domain/types.ts";

export interface DerivedFloorRuleSource {
  key: string;
  label: string;
}

export interface DerivedFloorRuleEntry {
  sequence: number;
  summary: string;
  positionLabel: string;
  sources: DerivedFloorRuleSource[];
}

export interface DerivedFloorRulesPresentation {
  entries: DerivedFloorRuleEntry[];
  emptyMessage: string;
}

export function deriveFloorRulesPresentation({
  events,
  sequence,
  selectedFloorOrdinal,
  sources,
}: {
  events: CrawlerEvent[];
  sequence: number;
  selectedFloorOrdinal: number | "all";
  sources: TimelineSource[];
}): DerivedFloorRulesPresentation {
  const ruleHistory = narrativeEventsAtOrBefore(
    events,
    sequence,
    selectedFloorOrdinal,
    "rule-changed",
  );
  const sourceTitleMap = new Map(sources.map((source) => [source.id, source.title]));

  const entries: DerivedFloorRuleEntry[] = ruleHistory.map((event) => {
    const evidenceList = Array.isArray(event.evidence) ? event.evidence : [];
    const ruleSources: DerivedFloorRuleSource[] = evidenceList.map((evidence, index) => {
      const title = sourceTitleMap.get(evidence.sourceId) ?? evidence.sourceId;
      const sectionSuffix = evidence.locator?.section ? ` · ${evidence.locator.section}` : "";
      return {
        key: `${evidence.sourceId}-${index}`,
        label: `SOURCE: ${title}${sectionSuffix}`,
      };
    });

    return {
      sequence: event.sequence,
      summary: event.summary,
      positionLabel: formatSequencePosition(event.position, evidenceList),
      sources: ruleSources,
    };
  });

  return {
    entries,
    emptyMessage: `No rule changes sourced in this floor scope at or before Sequence #${sequence}.`,
  };
}
