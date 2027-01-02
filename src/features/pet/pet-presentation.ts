import type { CrawlerEvent, Party, Pet, PetEquippedItem, TimelineEvent } from "../../../app/domain/types.ts";
import type {
  PresentationChange,
  PresentationMotionIntent,
  PresentationSemantics,
} from "../../presentation/semantic/public.ts";
import type {
  PaperDollAnatomy,
  PaperDollSlotNode,
} from "../../shared/ui/paper-doll-types.ts";

export interface RaptorSlotDefinition {
  id: "FANGS" | "NECK" | "BACK" | "CLAWS";
  codeLabel: string;
  partLabel: string;
  side: "left" | "right";
  anchor: { x: number; y: number };
}

export const RAPTOR_SLOTS: readonly RaptorSlotDefinition[] = [
  { id: "FANGS", codeLabel: "FANGS", partLabel: "Jaws / Teeth", side: "left", anchor: { x: 42, y: 74 } },
  { id: "NECK", codeLabel: "NECK", partLabel: "Collar / Neck", side: "left", anchor: { x: 74, y: 102 } },
  { id: "BACK", codeLabel: "BACK", partLabel: "Saddle / Back", side: "right", anchor: { x: 124, y: 114 } },
  { id: "CLAWS", codeLabel: "CLAWS", partLabel: "Hindlegs / Talons", side: "right", anchor: { x: 118, y: 218 } },
];

export function resolveRaptorSlotId(rawSlot?: string): RaptorSlotDefinition["id"] | null {
  const normalized = rawSlot?.trim().toLowerCase() ?? "";
  if (normalized === "fangs" || normalized === "teeth" || normalized === "mouth" || normalized === "jaw") {
    return "FANGS";
  }
  if (normalized === "neck" || normalized === "collar") {
    return "NECK";
  }
  if (normalized === "back" || normalized === "saddle") {
    return "BACK";
  }
  if (normalized === "claws" || normalized === "feet" || normalized === "talons") {
    return "CLAWS";
  }
  return null;
}

export function buildRaptorPaperDollSlots(
  equippedItems: readonly PetEquippedItem[],
): {
  slots: PaperDollSlotNode[];
  itemsBySlot: Record<RaptorSlotDefinition["id"], PetEquippedItem[]>;
} {
  const itemsBySlot: Record<RaptorSlotDefinition["id"], PetEquippedItem[]> = {
    FANGS: [],
    NECK: [],
    BACK: [],
    CLAWS: [],
  };

  for (const gear of equippedItems) {
    const slotId = resolveRaptorSlotId(gear.slot);
    if (slotId) {
      itemsBySlot[slotId].push(gear);
    }
  }

  for (const key of Object.keys(itemsBySlot) as RaptorSlotDefinition["id"][]) {
    itemsBySlot[key].sort((a, b) => (a.equippedAtSequence ?? 0) - (b.equippedAtSequence ?? 0));
  }

  const slots: PaperDollSlotNode[] = RAPTOR_SLOTS.map((def) => {
    const entries = itemsBySlot[def.id];
    const latest = entries.length > 0 ? entries[entries.length - 1] : undefined;
    return {
      id: def.id,
      codeLabel: def.codeLabel,
      partLabel: def.partLabel,
      itemName: latest?.name,
      extraCount: entries.length > 1 ? entries.length - 1 : undefined,
      isOccupied: entries.length > 0,
      side: def.side,
      anchor: def.anchor,
    };
  });

  return { slots, itemsBySlot };
}

const KNOWN_CRAWLER_NAMES: Record<string, string> = {
  "crawler-carl": "Carl",
  "crawler-donut": "Princess Donut",
};

function formatHumanSlug(raw: string): string {
  return raw
    .trim()
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function resolveBondHolderLabel(crawlerId: string, party?: Party): string {
  const member = party?.members?.find((m) => m.crawlerId === crawlerId);
  if (member?.name) return member.name;
  if (KNOWN_CRAWLER_NAMES[crawlerId]) return KNOWN_CRAWLER_NAMES[crawlerId];
  return formatHumanSlug(crawlerId.replace(/^crawler-/, ""));
}

export type PetHostilityState = "hostile" | "non-hostile" | "unknown";
export type PetBondState = "bonded" | "unbonded" | "unknown";
export type PetPresentationStatus = "not-established" | "established" | "known-empty" | "unknown" | "unavailable";

export interface DerivedPetItem {
  petId?: string;
  panelTitle: string;
  displayName: string;
  hasExplicitName: boolean;
  species: string;
  speciesLabel: string;
  origin: string;
  originValueFormatted: string;
  classification: string;
  classificationValueFormatted: string;
  hostilityState: PetHostilityState;
  hostilityLabel: string;
  bondState: PetBondState;
  bondStateLabel: string;
  unbondedNote?: string;
  bondHolderCrawlerId?: string;
  bondHolderLabel: string;
  title?: string;
  formattedTitle?: string;
  level?: number;
  formattedLevel?: string;
  deployment?: string;
  formattedDeployment?: string;
  conditionStatus?: string;
  equippedItems: Array<{ instanceId?: string; name: string; slot?: string; equippedAtSequence?: number }>;
  paperDollAnatomy?: PaperDollAnatomy;
  paperDollSlots?: PaperDollSlotNode[];
}

export interface DerivedPetPresentation {
  hasPets: boolean;
  petCount: number;
  badgeLabel: string;
  status: PetPresentationStatus;
  pets: DerivedPetItem[];
}

export interface PetPresentationSummary {
  hasPets: boolean;
  petCount: number;
  badgeLabel: string;
  semantics: PresentationSemantics;
  primaryPet?: {
    petId?: string;
    displayName: string;
    hasExplicitName: boolean;
    species: string;
    speciesLabel: string;
    hostilityState: string;
    hostilityLabel: string;
    bondState: string;
    bondStateLabel: string;
    bondHolderLabel: string;
    title?: string;
    formattedTitle?: string;
    level?: number;
    formattedLevel?: string;
  };
  motionIntent?: PresentationMotionIntent;
}

/** Derives the narrow Pet surface from the selected temporal Pet state. */
export function derivePetPresentation({
  pets,
  party,
  hasBeenEstablished,
}: {
  pets?: Pet[];
  party?: Party;
  hasBeenEstablished?: boolean;
}): DerivedPetPresentation {
  const activePets = pets ?? [];
  const petCount = activePets.length;
  const hasPets = petCount > 0;
  const status: PetPresentationStatus = hasPets
    ? "established"
    : pets === undefined
    ? (hasBeenEstablished ? "unavailable" : "not-established")
    : (hasBeenEstablished ? "known-empty" : "not-established");

  const bondedCount = activePets.filter((p) => p.bondState === "bonded").length;
  const unbondedCount = petCount - bondedCount;
  const badgeLabel = hasPets
    ? bondedCount > 0 && unbondedCount === 0
      ? `${bondedCount} ${bondedCount === 1 ? "PET" : "PETS"}`
      : bondedCount === 0
      ? `${unbondedCount} UNBONDED`
      : `${bondedCount} BONDED · ${unbondedCount} UNBONDED`
    : status === "unavailable"
    ? "UNAVAILABLE"
    : status === "known-empty"
    ? "NO PETS"
    : "NOT ESTABLISHED";

  const derivedPets: DerivedPetItem[] = activePets.map((pet) => {
    const displayName = pet.name ?? pet.species ?? "UNKNOWN PET";
    const hasExplicitName = Boolean(pet.name);
    const rawHostility = pet.hostility as string | undefined;
    let hostilityState: PetHostilityState = "unknown";
    let hostilityLabel = "UNKNOWN";
    if (rawHostility === "hostile") { hostilityState = "hostile"; hostilityLabel = "HOSTILE"; }
    else if (rawHostility === "non-hostile") { hostilityState = "non-hostile"; hostilityLabel = "NON-HOSTILE"; }
    else if (typeof rawHostility === "string" && rawHostility.trim()) hostilityLabel = rawHostility.toUpperCase();

    const rawBondState = pet.bondState as string | undefined;
    let bondState: PetBondState = "unknown";
    let bondStateLabel = "UNKNOWN";
    if (rawBondState === "bonded") { bondState = "bonded"; bondStateLabel = "BONDED"; }
    else if (rawBondState === "unbonded") { bondState = "unbonded"; bondStateLabel = "UNBONDED"; }
    else if (typeof rawBondState === "string" && rawBondState.trim()) bondStateLabel = rawBondState.toUpperCase();

    const panelTitle =
      bondState === "bonded"
        ? `PET · ${displayName.toUpperCase()}`
        : `UNBONDED PET-CLASS MOB · ${displayName.toUpperCase()}`;
    const unbondedNote =
      bondState === "unbonded"
        ? "Claimed pet-class mob — bond not yet established."
        : undefined;

    let bondHolderLabel = "UNKNOWN";
    if (pet.bondHolderCrawlerId) bondHolderLabel = resolveBondHolderLabel(pet.bondHolderCrawlerId, party);
    else if (bondState === "unbonded") bondHolderLabel = "NONE (UNBONDED)";
    else if (bondState === "bonded") bondHolderLabel = "UNKNOWN (BONDED)";

    const origin = pet.origin ?? "unknown";
    const originValueFormatted = typeof pet.origin === "string" && pet.origin.trim() ? formatHumanSlug(pet.origin) : "Unknown";
    const classification = pet.classification ?? "unknown";
    const classificationValueFormatted = typeof pet.classification === "string" && pet.classification.trim() ? formatHumanSlug(pet.classification) : "Unknown";

    const equippedItems = pet.equippedItems ? [...pet.equippedItems] : [];
    const isRaptor = (pet.species ?? "").toLowerCase().includes("mongoliensis") || pet.petId === "pet-mongo";
    const paperDollAnatomy: PaperDollAnatomy | undefined = isRaptor ? "raptor" : undefined;
    const paperDollSlots = isRaptor ? buildRaptorPaperDollSlots(equippedItems).slots : undefined;

    return {
      petId: pet.petId,
      panelTitle,
      displayName,
      hasExplicitName,
      species: pet.species ?? "unknown",
      speciesLabel: pet.species ? `Species: ${formatHumanSlug(pet.species)}` : "Species: Unknown",
      origin,
      originValueFormatted,
      classification,
      classificationValueFormatted,
      hostilityState,
      hostilityLabel,
      bondState,
      bondStateLabel,
      unbondedNote,
      bondHolderCrawlerId: pet.bondHolderCrawlerId,
      bondHolderLabel,
      title: pet.title,
      formattedTitle: pet.title ? `«${pet.title}»` : undefined,
      level: pet.level,
      formattedLevel: pet.level !== undefined ? `Level ${pet.level}` : undefined,
      deployment: pet.deployment,
      formattedDeployment: typeof pet.deployment === "string" && pet.deployment.trim() ? formatHumanSlug(pet.deployment) : undefined,
      conditionStatus: pet.condition?.status,
      equippedItems,
      paperDollAnatomy,
      paperDollSlots,
    };
  });

  return {
    hasPets,
    petCount,
    badgeLabel,
    status,
    pets: derivedPets,
  };
}

/** Derives Pet summary and transition semantics for composition boundaries. */
export function derivePetPresentationSummary({
  pets,
  events = [],
  currentSeq = 0,
  isLivePetTransition = false,
}: {
  pets?: Pet[];
  events?: (TimelineEvent | CrawlerEvent)[];
  currentSeq?: number;
  isLivePetTransition?: boolean;
}): PetPresentationSummary {
  const historyEvents = events.filter((e) => (e.sequence ?? 0) <= currentSeq);
  const hasBeenEstablished = historyEvents.some(
    (e) =>
      e.type === "PetAcquired" ||
      e.type === "PetHostilityChanged" ||
      e.type === "PetBonded" ||
      e.type === "PetClassificationChanged"
  );

  const derived = derivePetPresentation({ pets, hasBeenEstablished });
  const currentEvent = events.find((e) => (e.sequence ?? 0) === currentSeq);
  const eventType = currentEvent?.type;

  let change: PresentationChange | undefined = undefined;
  let motionIntent: PresentationMotionIntent | undefined = undefined;

  if (eventType === "PetAcquired") {
    change = "newly-established";
    if (isLivePetTransition) {
      motionIntent = "established";
    }
  } else if (
    eventType === "PetHostilityChanged" ||
    eventType === "PetBonded" ||
    eventType === "PetClassificationChanged"
  ) {
    change = "changed";
    if (isLivePetTransition) {
      motionIntent = "changed";
    }
  }

  const semantics = mapPetStatusToSemantics(derived.status, change);
  const primary = derived.pets[0];

  return {
    hasPets: derived.hasPets,
    petCount: derived.petCount,
    badgeLabel: derived.badgeLabel,
    semantics,
    primaryPet: primary
      ? {
          petId: primary.petId,
          displayName: primary.displayName,
          hasExplicitName: primary.hasExplicitName,
          species: primary.species,
          speciesLabel: primary.speciesLabel,
          hostilityState: primary.hostilityState,
          hostilityLabel: primary.hostilityLabel,
          bondState: primary.bondState,
          bondStateLabel: primary.bondStateLabel,
          bondHolderLabel: primary.bondHolderLabel,
          title: primary.title,
          formattedTitle: primary.formattedTitle,
          level: primary.level,
          formattedLevel: primary.formattedLevel,
        }
      : undefined,
    motionIntent,
  };
}

/**
 * Maps Pet status and optional change intent into presentation semantics.
 */
export function mapPetStatusToSemantics(
  petStatus: PetPresentationStatus,
  change?: PresentationChange
): PresentationSemantics {
  switch (petStatus) {
    case "known-empty":
      return { status: "known-empty", affordance: "none" };
    case "established":
      return {
        status: "present",
        ...(change ? { change } : {}),
        affordance: "none",
      };
    case "not-established":
      return { status: "not-established", affordance: "none" };
    case "unavailable":
      return { status: "unavailable", affordance: "none" };
    case "unknown":
    default:
      return { status: "unknown", affordance: "none" };
  }
}
