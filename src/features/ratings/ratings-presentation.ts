import type {
  LeaderboardSnapshot,
  Party,
  ProjectedObservationValue,
  SponsorshipRecipient,
  SponsorshipRecord,
  SponsorshipStatus,
} from "../../../app/domain/types";
import { deriveEvidencePresentation, type EvidencePresentation } from "../timeline/public.ts";

export type RatingsMetricGroup = "audience" | "engagement" | "patronage" | "ranking" | "bounty";
export type SponsorshipFilter = SponsorshipRecipient | "all";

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

export interface DerivedLeaderboardRow {
  rank: number;
  rankLabel: string;
  crawlerName: string;
  crawlerId?: string;
  levelLabel: string;
  bountyLabel: string;
  isCarl: boolean;
  isPartyMember: boolean;
}

export interface DerivedLeaderboardPresentation {
  status: "draft" | "official";
  statusLabel: "DRAFT" | "OFFICIAL";
  label: string;
  publishedAtSequence: number;
  note?: string;
  hasBounties: boolean;
  entries: DerivedLeaderboardRow[];
}

export interface DerivedSponsorshipEntry {
  sponsorshipId: string;
  recipient: SponsorshipRecipient;
  recipientLabel: string;
  slot: 1 | 2 | 3;
  slotLabel: string;
  sponsorName: string;
  organization?: string;
  status: SponsorshipStatus;
  statusLabel: "ACTIVE" | "VOIDED" | "ENDED";
  benefits?: string;
  obligations?: string;
  note?: string;
  updatedAtSequence: number;
}

export interface DerivedSponsorshipPresentation {
  maxSlots: 3;
  entries: DerivedSponsorshipEntry[];
  countsByFilter: Record<SponsorshipFilter, number>;
  activeSlotsByRecipient: Record<SponsorshipRecipient, number>;
}

export interface DerivedRatingsPresentation {
  audienceBadgeLabel: string;
  totalViewersFormatted?: string;
  hasMetrics: boolean;
  groups: RatingsGroupPresentation[];
  leaderboard?: DerivedLeaderboardPresentation;
  sponsorship?: DerivedSponsorshipPresentation;
}

const headings: Record<RatingsMetricGroup, string> = {
  audience: "AUDIENCE",
  engagement: "ENGAGEMENT",
  patronage: "PATRONAGE",
  ranking: "RANKING",
  bounty: "BOUNTY",
};

const RECIPIENT_LABELS: Record<SponsorshipRecipient, string> = {
  carl: "Carl",
  donut: "Princess Donut",
  katia: "Katia Grim",
};

const STATUS_LABELS: Record<SponsorshipStatus, "ACTIVE" | "VOIDED" | "ENDED"> = {
  active: "ACTIVE",
  voided: "VOIDED",
  ended: "ENDED",
};

const definitions: Array<[string, string, RatingsMetricGroup, (value: number | string) => string | number]> = [
  ["viewers", "Views", "audience", value => value],
  ["followers", "Followers", "audience", value => value],
  ["favorites", "Favorites", "engagement", value => value],
  ["patrons", "Patrons", "patronage", value => value],
  ["leaderboardRank", "Floor rank", "ranking", value => `#${value}`],
  ["bounty", "Bounty", "bounty", value => typeof value === "number" ? `${value.toLocaleString()} g` : value],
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

function deriveLeaderboardPresentation(
  leaderboard: LeaderboardSnapshot | undefined,
  party: Party | undefined,
): DerivedLeaderboardPresentation | undefined {
  if (!leaderboard || leaderboard.entries.length === 0) return undefined;

  const partyIds = new Set((party?.members ?? []).map((member) => member.crawlerId));
  const hasBounties = leaderboard.entries.some((entry) => typeof entry.bountyGold === "number");

  return {
    status: leaderboard.status,
    statusLabel: leaderboard.status === "draft" ? "DRAFT" : "OFFICIAL",
    label: leaderboard.label,
    publishedAtSequence: leaderboard.publishedAtSequence,
    note: leaderboard.note,
    hasBounties,
    entries: leaderboard.entries.map((entry) => {
      const isCarl = entry.crawlerId === "crawler-carl";
      const isPartyMember = Boolean(entry.crawlerId && partyIds.has(entry.crawlerId));
      return {
        rank: entry.rank,
        rankLabel: entry.tied ? `#${entry.rank} (T)` : `#${entry.rank}`,
        crawlerName: entry.crawlerName,
        crawlerId: entry.crawlerId,
        levelLabel: typeof entry.level === "number" ? `Lvl ${entry.level}` : "—",
        bountyLabel: typeof entry.bountyGold === "number" ? `${entry.bountyGold.toLocaleString()} g` : "—",
        isCarl,
        isPartyMember,
      };
    }),
  };
}

function deriveSponsorshipPresentation(
  sponsorships: SponsorshipRecord[] | undefined,
): DerivedSponsorshipPresentation | undefined {
  if (!sponsorships || sponsorships.length === 0) return undefined;

  const sorted = [...sponsorships].sort((a, b) => {
    const aActive = a.status === "active" ? 0 : 1;
    const bActive = b.status === "active" ? 0 : 1;
    if (aActive !== bActive) return aActive - bActive;
    if (a.slot !== b.slot) return a.slot - b.slot;
    return b.updatedAtSequence - a.updatedAtSequence;
  });

  const entries: DerivedSponsorshipEntry[] = sorted.map((record) => ({
    sponsorshipId: record.sponsorshipId,
    recipient: record.recipient,
    recipientLabel: RECIPIENT_LABELS[record.recipient],
    slot: record.slot,
    slotLabel: `SLOT ${record.slot}`,
    sponsorName: record.sponsorName,
    organization: record.organization,
    status: record.status,
    statusLabel: STATUS_LABELS[record.status],
    benefits: record.benefits,
    obligations: record.obligations,
    note: record.note,
    updatedAtSequence: record.updatedAtSequence,
  }));

  const countsByFilter: Record<SponsorshipFilter, number> = {
    carl: entries.filter((e) => e.recipient === "carl").length,
    donut: entries.filter((e) => e.recipient === "donut").length,
    katia: entries.filter((e) => e.recipient === "katia").length,
    all: entries.length,
  };

  const activeSlotsByRecipient: Record<SponsorshipRecipient, number> = {
    carl: entries.filter((e) => e.recipient === "carl" && e.status === "active").length,
    donut: entries.filter((e) => e.recipient === "donut" && e.status === "active").length,
    katia: entries.filter((e) => e.recipient === "katia" && e.status === "active").length,
  };

  return {
    maxSlots: 3,
    entries,
    countsByFilter,
    activeSlotsByRecipient,
  };
}

/** Derives the narrow Ratings surface from the selected temporal observation set. */
export function deriveRatingsPresentation({
  observations = {},
  leaderboard,
  sponsorships,
  party,
  isLive,
  sequence,
}: {
  observations?: Record<string, ProjectedObservationValue>;
  leaderboard?: LeaderboardSnapshot;
  sponsorships?: SponsorshipRecord[];
  party?: Party;
  isLive: boolean;
  sequence?: number;
}): DerivedRatingsPresentation {
  const viewers = observations.viewers;
  const totalViewersFormatted = viewers && typeof viewers.value === "number"
    ? viewers.value.toLocaleString()
    : undefined;

  const derivedLeaderboard = deriveLeaderboardPresentation(leaderboard, party);
  const derivedSponsorship = deriveSponsorshipPresentation(sponsorships);
  const hasScalarMetrics = definitions.some(([key]) => Boolean(observations[key]));
  const hasMetrics = hasScalarMetrics || Boolean(derivedLeaderboard) || Boolean(derivedSponsorship);

  const metrics: RatingsMetricPresentation[] = hasScalarMetrics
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
    audienceBadgeLabel: isLive ? "LIVE AUDIENCE" : "REPLAY AUDIENCE",
    totalViewersFormatted,
    groups,
    leaderboard: derivedLeaderboard,
    sponsorship: derivedSponsorship,
    hasMetrics,
  };
}
