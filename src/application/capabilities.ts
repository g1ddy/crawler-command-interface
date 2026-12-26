import type {
  CrawlerEvent,
  CrawlerState,
  ProjectedObservationsState,
} from "../../app/domain/types";

export type CanonCapability =
  | "crawler"
  | "inventory"
  | "skills"
  | "magic"
  | "quests"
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

export function evaluateCanonCapabilities(
  input: CapabilityEvaluationInput,
): CanonCapabilities {
  const { state, observations, events, sequence } = input;
  return {
    crawler: true,
    inventory: true,
    skills: true,
    magic: state.spells.length > 0,
    quests: state.quests.length > 0,
    ratings: Object.keys(observations.broadcast).length > 0,
    party: Boolean(state.party && state.party.members.length >= 2),
    pet: Boolean(state.pets && state.pets.some((p) => p.bondState === "bonded")),
    messages: Boolean(
      state.messages && (state.messages.channels.length > 0 || state.messages.entries.length > 0),
    ),
    notifications: events.some(
      (event) => event.sequence <= sequence && event.notificationDelivery?.delivered === true,
    ),
  };
}
