import type {
  CrawlerEvent,
  CrawlerState,
  CrawlerTimelineDocument,
  ProjectedObservationsState,
} from "../../app/domain/types";

export type CanonCapability =
  | "crawler"
  | "inventory"
  | "workshop"
  | "cookbook"
  | "skills"
  | "magic"
  | "quests"
  | "map"
  | "ratings"
  | "party"
  | "pet"
  | "messages"
  | "notifications";

export type CanonCapabilities = Record<CanonCapability, boolean>;

export interface CapabilityEvaluationInput {
  state: CrawlerState;
  observations: ProjectedObservationsState;
  events: CrawlerEvent[];
  sequence: number;
}

export interface CapabilityUnlockBoundary {
  sequence: number;
  floor?: number;
  book?: number;
  chapter?: number;
  summary?: string;
}

export function isWorkshopUnlockEvent(
  event: Pick<CrawlerEvent, "id" | "type"> & { crafting?: { workstation?: string } },
): boolean {
  if (event.id === "evt-f4-sappers-table-placed") return true;
  if (event.type === "ItemCrafted") {
    const workstation = event.crafting?.workstation?.trim();
    if (workstation && !/^field-crafted$/i.test(workstation)) {
      return true;
    }
  }
  return false;
}

export function isCookbookUnlockEvent(event: Pick<CrawlerEvent, "id">): boolean {
  return event.id === "evt-f4-cookbook-acquired";
}

export function isMapUnlockEvent(event: Pick<CrawlerEvent, "id">): boolean {
  return event.id === "evt-f1-entered";
}

export function evaluateCanonCapabilities(
  input: CapabilityEvaluationInput,
): CanonCapabilities {
  const { state, observations, events, sequence } = input;
  return {
    crawler: true,
    inventory: true,
    workshop: events.some(
      (event) => event.sequence <= sequence && isWorkshopUnlockEvent(event),
    ),
    cookbook: events.some(
      (event) => event.sequence <= sequence && isCookbookUnlockEvent(event),
    ),
    skills: true,
    magic: state.spells.length > 0,
    quests: state.quests.length > 0,
    map: events.some(
      (event) => event.sequence <= sequence && isMapUnlockEvent(event),
    ),
    ratings: Object.keys(observations.broadcast).length > 0,
    party: Boolean(state.party && state.party.members.length >= 2),
    pet: Boolean(state.pets && state.pets.length > 0),
    messages: Boolean(
      state.messages && (state.messages.channels.length > 0 || state.messages.entries.length > 0),
    ),
    notifications: events.some(
      (event) => event.sequence <= sequence && event.notificationDelivery?.delivered === true,
    ),
  };
}

function boundaryFromEvent(event: Pick<CrawlerEvent, "sequence" | "position" | "summary">): CapabilityUnlockBoundary {
  return {
    sequence: event.sequence,
    floor: event.position?.floor,
    book: event.position?.book,
    chapter: event.position?.chapter,
    summary: event.summary,
  };
}

const BROADCAST_METRIC_FIELDS = [
  "viewers",
  "followers",
  "favorites",
  "patrons",
  "leaderboardRank",
  "bounty",
] as const;

function hasNumericBroadcastMetric(
  obs: NonNullable<CrawlerTimelineDocument["observations"]>[number],
): boolean {
  if (obs.kind !== "broadcast-metrics") return false;
  const record = obs as unknown as Record<string, unknown>;
  return BROADCAST_METRIC_FIELDS.some(
    (field) => typeof record[field] === "number" && Number.isFinite(record[field]),
  );
}

/**
 * Dynamically derives the first timeline sequence and story position where a
 * canon-gated capability unlocks. Returns null for always-available views or
 * when the current timeline document never unlocks the capability.
 */
export function findCapabilityUnlockBoundary(
  timelineDoc: Pick<CrawlerTimelineDocument, "events" | "observations">,
  capability: CanonCapability,
): CapabilityUnlockBoundary | null {
  if (capability === "crawler" || capability === "inventory" || capability === "skills") {
    return null;
  }

  const sortedEvents = [...timelineDoc.events].sort((a, b) => a.sequence - b.sequence);

  if (capability === "ratings") {
    const broadcastObservations = [...(timelineDoc.observations ?? [])]
      .filter(hasNumericBroadcastMetric)
      .sort((a, b) => a.sequence - b.sequence);
    const firstObs = broadcastObservations[0];
    if (!firstObs) return null;
    const matchingEvent = sortedEvents.find((event) => event.sequence === firstObs.sequence);
    return {
      sequence: firstObs.sequence,
      floor: matchingEvent?.position?.floor,
      book: matchingEvent?.position?.book,
      chapter: matchingEvent?.position?.chapter,
      summary: matchingEvent?.summary,
    };
  }

  const matcher: ((event: CrawlerTimelineDocument["events"][number]) => boolean) | null = (() => {
    switch (capability) {
      case "workshop":
        return (event) => isWorkshopUnlockEvent(event as Pick<CrawlerEvent, "id" | "type"> & { crafting?: { workstation?: string } });
      case "cookbook":
        return (event) => isCookbookUnlockEvent(event);
      case "map":
        return (event) => isMapUnlockEvent(event);
      case "magic":
        return (event) => event.type === "SpellGranted";
      case "quests":
        return (event) => event.type === "QuestUpdated";
      case "party":
        return (event) => event.type === "PartyFormed" || event.type === "PartyMemberJoined";
      case "pet":
        return (event) => event.type === "PetAcquired" || event.type === "PetBonded";
      case "messages":
        return (event) => event.type === "ChatChannelUnlocked" || event.type === "MessageReceived";
      case "notifications":
        return (event) => event.notificationDelivery?.delivered === true;
    }
  })();

  if (!matcher) return null;
  const firstEvent = sortedEvents.find(matcher);
  return firstEvent ? boundaryFromEvent(firstEvent) : null;
}
