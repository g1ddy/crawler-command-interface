import type { ProjectedObservationValue } from "../../../app/domain/types";
import { deriveEvidencePresentation, type EvidencePresentation } from "../timeline/public.ts";

export type RatingsMetricGroup = "audience" | "engagement" | "patronage" | "ranking" | "bounty";

export interface RatingsMetric {
  label: string;
  value: string | number;
  group: RatingsMetricGroup;
  observation: ProjectedObservationValue;
}

export interface RatingsMetricPresentation {
  key: string;
  label: string;
  value: string | number;
  group: RatingsMetricGroup;
  observation?: ProjectedObservationValue;
  formattedValue?: string;
  evidence: EvidencePresentation;
}

export interface RatingsGroupPresentation {
  group: RatingsMetricGroup;
  title: string;
  metrics: RatingsMetricPresentation[];
}

export interface DerivedRatingsPresentation {
  audienceBadgeLabel: string;
  totalViewersFormatted?: string;
  hasMetrics: boolean;
  groups: RatingsGroupPresentation[];
}

const headings: Record<RatingsMetricGroup, string> = {
  audience: "AUDIENCE",
  engagement: "ENGAGEMENT",
  patronage: "PATRONAGE",
  ranking: "RANKING",
  bounty: "BOUNTY",
};

const definitions: Array<[string, string, RatingsMetricGroup, (value: number | string) => string | number]> = [
  ["viewers", "Views", "audience", value => value],
  ["followers", "Followers", "audience", value => value],
  ["favorites", "Favorites", "engagement", value => value],
  ["patrons", "Patrons", "patronage", value => value],
  ["leaderboardRank", "Floor rank", "ranking", value => `#${value}`],
  ["bounty", "Bounty", "bounty", value => value],
];

const CORE_RATINGS_KEYS = new Set(["favorites", "patrons"]);

export function projectRatingsMetrics(observations: Record<string, ProjectedObservationValue>): RatingsMetric[] {
  return definitions.flatMap(([key, label, group, format]) => {
    const observation = observations[key];
    return observation
      ? [{ label, value: format(observation.value as number), group, observation }]
      : [];
  });
}

/** Derives the narrow Ratings surface from the selected temporal observation set. */
export function deriveRatingsPresentation({
  observations = {},
  isLive,
  sequence,
}: {
  observations?: Record<string, ProjectedObservationValue>;
  isLive: boolean;
  sequence?: number;
}): DerivedRatingsPresentation {
  const viewers = observations.viewers;
  const totalViewersFormatted = viewers && typeof viewers.value === "number"
    ? viewers.value.toLocaleString()
    : undefined;

  const hasMetrics = definitions.some(([key]) => Boolean(observations[key]));

  const metrics: RatingsMetricPresentation[] = hasMetrics
    ? definitions.flatMap<RatingsMetricPresentation>(([key, label, group, format]) => {
        const observation = observations[key];
        if (!observation) {
          if (!CORE_RATINGS_KEYS.has(key)) return [];
          return [{
            key,
            label,
            value: "—",
            formattedValue: "—",
            group,
            observation: undefined,
            evidence: deriveEvidencePresentation(undefined, sequence),
          }];
        }
        return [{
          key,
          label,
          value: format(observation.value as number),
          formattedValue: typeof observation.value === "number" ? observation.value.toLocaleString() : String(observation.value),
          group,
          observation,
          evidence: deriveEvidencePresentation(observation, sequence),
        }];
      })
    : [];

  const groups = (Object.keys(headings) as RatingsMetricGroup[])
    .map(group => ({ group, title: headings[group], metrics: metrics.filter(metric => metric.group === group) }))
    .filter(group => group.metrics.length > 0);

  return {
    audienceBadgeLabel: `${isLive ? "LIVE AUDIENCE" : "REPLAY AUDIENCE"}${totalViewersFormatted ? ` ${totalViewersFormatted}` : ""}`,
    totalViewersFormatted,
    groups,
    hasMetrics,
  };
}
