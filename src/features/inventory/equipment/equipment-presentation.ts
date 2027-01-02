import type {
  AttributeName,
  EquippedSlotMap,
  InventoryItem,
  Pet,
  ProjectedEquipmentObservation,
} from "../../../../app/domain/types.ts";
import {
  checkItemRequirements,
  compareGearStats,
  type RequirementResult,
  type StatDelta,
} from "../../../../app/domain/stats.ts";
import type { EquipmentSlot } from "../../../application/crawler-action-contracts.ts";
import type { PresentationTone } from "../../../presentation/semantic/public.ts";
import type {
  PaperDollAnatomy,
  PaperDollRarityTone,
  PaperDollSide,
  PaperDollSlotNode,
} from "../../../shared/ui/paper-doll-types.ts";
import { buildRaptorPaperDollSlots } from "../../pet/public.ts";

export const EQUIPMENT_SLOTS: readonly [EquipmentSlot, string, string][] = [
  ["HEAD", "◉", "Headgear"],
  ["FACE", "◌", "Visor/Mask"],
  ["NECK", "◇", "Amulet/Necklace"],
  ["TORSO", "◈", "Body Armor/Vest"],
  ["WRISTS", "▱", "Bracers"],
  ["RING", "💍", "Finger Ring"],
  ["WAIST", "▰", "Belt/Waistband"],
  ["LEGS", "╿", "Leg Armor"],
  ["KNEES", "▥", "Knee Protection"],
  ["FEET", "▰", "Footwear/Boots"],
  ["SPECIAL", "✦", "Relic/Special"],
];

const HUMANOID_LAYOUT: readonly {
  slot: EquipmentSlot;
  side: PaperDollSide;
  anchor: { x: number; y: number };
}[] = [
  { slot: "HEAD", side: "left", anchor: { x: 110, y: 34 } },
  { slot: "NECK", side: "left", anchor: { x: 110, y: 78 } },
  { slot: "TORSO", side: "left", anchor: { x: 110, y: 132 } },
  { slot: "WAIST", side: "left", anchor: { x: 110, y: 188 } },
  { slot: "LEGS", side: "left", anchor: { x: 92, y: 236 } },
  { slot: "FEET", side: "left", anchor: { x: 88, y: 384 } },
  { slot: "FACE", side: "right", anchor: { x: 110, y: 52 } },
  { slot: "SPECIAL", side: "right", anchor: { x: 156, y: 98 } },
  { slot: "WRISTS", side: "right", anchor: { x: 176, y: 178 } },
  { slot: "RING", side: "right", anchor: { x: 188, y: 214 } },
  { slot: "KNEES", side: "right", anchor: { x: 132, y: 298 } },
];

const FELINE_SLOTS: readonly {
  id: "HEAD" | "NECK" | "TORSO" | "FEET";
  codeLabel: string;
  partLabel: string;
  side: PaperDollSide;
  anchor: { x: number; y: number };
}[] = [
  { id: "HEAD", codeLabel: "HEAD", partLabel: "Crown / Ears", side: "left", anchor: { x: 76, y: 60 } },
  { id: "NECK", codeLabel: "NECK", partLabel: "Neck Ruff / Collar", side: "left", anchor: { x: 82, y: 106 } },
  { id: "TORSO", codeLabel: "TORSO", partLabel: "Coat / Back", side: "right", anchor: { x: 124, y: 140 } },
  { id: "FEET", codeLabel: "FEET", partLabel: "Paws / Anklets", side: "right", anchor: { x: 88, y: 216 } },
];

function toPaperDollRarity(rarity: string | undefined): PaperDollRarityTone {
  const lower = rarity?.toLowerCase();
  if (
    lower === "common" ||
    lower === "uncommon" ||
    lower === "rare" ||
    lower === "silver" ||
    lower === "gold" ||
    lower === "epic" ||
    lower === "legendary"
  ) {
    return lower;
  }
  return "unknown";
}

export function matchesEquipmentSlot(
  itemSlot: string | undefined,
  targetSlot: EquipmentSlot,
): boolean {
  if (targetSlot === "SPECIAL") return true;
  if (!itemSlot) return true;
  const normalized = itemSlot.trim().toUpperCase();
  if (targetSlot === "TORSO") {
    return normalized === "TORSO" || normalized === "UNDERSHIRT" || normalized === "CHEST";
  }
  if (targetSlot === "WRISTS") {
    return normalized === "WRISTS" || normalized === "HANDS";
  }
  if (targetSlot === "FEET") {
    return normalized === "FEET" || normalized === "ANKLES";
  }
  return normalized === targetSlot;
}

export interface DerivedEquipmentSlotPresentation {
  slot: EquipmentSlot;
  icon: string;
  label: string;
  occupant?: InventoryItem;
  observation?: ProjectedEquipmentObservation;
  observedOccupant?: InventoryItem;
}

export interface EquipmentActionCapabilities {
  canEquip: boolean;
  canUnequip: boolean;
  canRepair: boolean;
  canToggleLock: boolean;
  canDiscard: boolean;
}

export interface DerivedEquipmentPresentation {
  slots: DerivedEquipmentSlotPresentation[];
  paperDollSlots: PaperDollSlotNode[];
  selectedSlot: EquipmentSlot;
  equippedItem?: InventoryItem;
  slotObservation?: ProjectedEquipmentObservation;
  slotCandidates: InventoryItem[];
  quickEquipEligibleById: Record<string, boolean>;
  activeCandidate?: InventoryItem;
  requirements: RequirementResult;
  statDeltas: StatDelta[];
  candidateActions: EquipmentActionCapabilities;
  canUnequipEquipped: boolean;
}

export interface DeriveEquipmentPresentationInput {
  inventory: InventoryItem[];
  equippedSlots: EquippedSlotMap | Record<string, string | null | undefined>;
  observations: Record<EquipmentSlot, ProjectedEquipmentObservation | undefined>;
  crawler: { attributes?: Partial<Record<AttributeName, number>>; level?: number | null; class?: string; race?: string };
  selectedSlot: EquipmentSlot;
  selectedCandidateId: string | null;
  isLive?: boolean;
}

function resolveEquippedInstanceId(
  equippedSlots: EquippedSlotMap | Record<string, string | null | undefined>,
  slot: EquipmentSlot,
): string | null | undefined {
  if (slot === "TORSO") {
    return equippedSlots.TORSO ?? equippedSlots.UNDERSHIRT;
  }
  return equippedSlots[slot];
}

export function deriveEquipmentPresentation(
  input: DeriveEquipmentPresentationInput,
): DerivedEquipmentPresentation {
  const {
    inventory,
    equippedSlots,
    observations,
    crawler,
    selectedSlot,
    selectedCandidateId,
    isLive = true,
  } = input;

  const inventoryMap = new Map<string, InventoryItem>();
  for (const item of inventory) {
    if (item.instanceId && !inventoryMap.has(item.instanceId)) {
      inventoryMap.set(item.instanceId, item);
    }
  }

  const equippedInstanceId = resolveEquippedInstanceId(equippedSlots, selectedSlot);
  const equippedItem = equippedInstanceId ? inventoryMap.get(equippedInstanceId) : undefined;

  const slotCandidates = inventory.filter((item) => {
    const isEquipment = item.category === "EQUIPMENT" || item.category === "equipment";
    if (!isEquipment) return false;
    return matchesEquipmentSlot(item.slot, selectedSlot);
  });

  const quickEquipEligibleById: Record<string, boolean> = {};
  for (const candidate of slotCandidates) {
    const reqMet = checkItemRequirements(
      crawler as Parameters<typeof checkItemRequirements>[0],
      candidate.requirements,
    ).met;
    quickEquipEligibleById[candidate.instanceId] =
      isLive && candidate.instanceId !== equippedInstanceId && reqMet;
  }

  const isCandidateRequested = selectedCandidateId !== null;
  const activeCandidate = isCandidateRequested
    ? slotCandidates.find((c) => c.instanceId === selectedCandidateId)
    : slotCandidates.find((c) => c.instanceId !== equippedInstanceId) ?? slotCandidates[0] ?? equippedItem;

  const requirements = activeCandidate
    ? checkItemRequirements(crawler as Parameters<typeof checkItemRequirements>[0], activeCandidate.requirements)
    : { met: false, details: [] };

  const statDeltas = compareGearStats(equippedItem, activeCandidate);

  const slotObservation = observations[selectedSlot];

  const slotsPresentation: DerivedEquipmentSlotPresentation[] = EQUIPMENT_SLOTS.map(([name, icon, label]) => {
    const occupantId = resolveEquippedInstanceId(equippedSlots, name);
    const occupant = occupantId ? inventoryMap.get(occupantId) : undefined;
    const obs = observations[name];
    const observedOccupant = obs?.itemInstanceId ? inventoryMap.get(obs.itemInstanceId) : undefined;

    return {
      slot: name,
      icon,
      label,
      occupant,
      observation: obs,
      observedOccupant,
    };
  });

  const slotPresentationByName = new Map(slotsPresentation.map((entry) => [entry.slot, entry]));

  const paperDollSlots: PaperDollSlotNode[] = HUMANOID_LAYOUT.map(({ slot, side, anchor }) => {
    const entry = slotPresentationByName.get(slot)!;
    const shownItem = entry.observation ? entry.observedOccupant : entry.occupant;
    const isObservedOccupied = Boolean(entry.observation?.itemInstanceId);
    const isOccupied = Boolean(entry.occupant || entry.observedOccupant || isObservedOccupied);
    return {
      id: slot,
      codeLabel: slot,
      partLabel: entry.label,
      itemName: isOccupied ? formatEquipmentSlotLabel(entry) : undefined,
      rarity: shownItem ? toPaperDollRarity(shownItem.rarity) : undefined,
      isOccupied,
      isObserved: Boolean(entry.observation),
      side,
      anchor,
    };
  });

  const isCandidateEquipped = activeCandidate?.instanceId === equippedItem?.instanceId;

  const candidateActions: EquipmentActionCapabilities = {
    canEquip: isLive && Boolean(activeCandidate) && !isCandidateEquipped && requirements.met,
    canUnequip: isLive && Boolean(activeCandidate) && Boolean(isCandidateEquipped),
    canRepair:
      isLive &&
      Boolean(activeCandidate?.durability) &&
      (activeCandidate?.durability?.current ?? 0) < (activeCandidate?.durability?.max ?? 0),
    canToggleLock: isLive && Boolean(activeCandidate),
    canDiscard:
      isLive &&
      Boolean(activeCandidate) &&
      !activeCandidate?.isEquipped &&
      !activeCandidate?.isLocked,
  };

  const canUnequipEquipped = isLive && Boolean(equippedItem);

  return {
    slots: slotsPresentation,
    paperDollSlots,
    selectedSlot,
    equippedItem,
    slotObservation,
    slotCandidates,
    quickEquipEligibleById,
    activeCandidate,
    requirements,
    statDeltas,
    candidateActions,
    canUnequipEquipped,
  };
}

export interface CompanionGearEntry {
  key: string;
  name: string;
  slotLabel: string;
  equippedAtSequence?: number;
  inventoryItem?: InventoryItem;
  note?: string;
}

export interface DerivedCompanionEquipmentPresentation {
  subject: "mongo" | "donut";
  title: string;
  subtitle: string;
  anatomy: PaperDollAnatomy;
  slots: PaperDollSlotNode[];
  activeSlotId: string;
  entriesForSelectedSlot: CompanionGearEntry[];
  notice: string;
}

function resolveDonutSlotId(item: InventoryItem): "HEAD" | "NECK" | "TORSO" | "FEET" | null {
  const rawSlot = item.slot?.trim().toUpperCase();
  const lowerName = item.name.toLowerCase();
  if (rawSlot === "HEAD" || /crown|tiara|hat|kerchief/.test(lowerName)) return "HEAD";
  if (rawSlot === "NECK" || /collar|necklace|cloak|scarf/.test(lowerName)) return "NECK";
  if (rawSlot === "TORSO" || rawSlot === "UNDERSHIRT" || rawSlot === "CHEST" || /vest|shirt|cape|saddle/.test(lowerName)) {
    return "TORSO";
  }
  if (rawSlot === "FEET" || rawSlot === "ANKLES" || /anklet|boot|paw|toe ring/.test(lowerName)) {
    return "FEET";
  }
  return null;
}

export function deriveCompanionEquipmentPresentation({
  subject,
  pet,
  inventory,
  selectedSlotId,
}: {
  subject: "mongo" | "donut";
  pet?: Pet;
  inventory: readonly InventoryItem[];
  selectedSlotId?: string | null;
}): DerivedCompanionEquipmentPresentation {
  if (subject === "mongo") {
    const equippedItems = pet?.equippedItems ?? [];
    const { slots, itemsBySlot } = buildRaptorPaperDollSlots(equippedItems);
    const defaultSlotId = slots.find((s) => s.isOccupied)?.id ?? "FANGS";
    const activeSlotId = slots.some((s) => s.id === selectedSlotId)
      ? (selectedSlotId as keyof typeof itemsBySlot)
      : (defaultSlotId as keyof typeof itemsBySlot);

    const byInstanceId = new Map(inventory.map((i) => [i.instanceId, i]));
    const byLowerName = new Map(inventory.map((i) => [i.name.toLowerCase(), i]));

    const entriesForSelectedSlot: CompanionGearEntry[] = (itemsBySlot[activeSlotId] ?? []).map(
      (gear, index) => {
        const matchedItem =
          (gear.instanceId ? byInstanceId.get(gear.instanceId) : undefined) ??
          byLowerName.get(gear.name.toLowerCase());
        return {
          key: gear.instanceId ?? `${gear.name}-${index}`,
          name: gear.name,
          slotLabel: gear.slot?.toUpperCase() ?? activeSlotId,
          equippedAtSequence: gear.equippedAtSequence,
          inventoryItem: matchedItem,
        };
      },
    );

    return {
      subject: "mongo",
      title: pet?.name ? `${pet.name}${pet.title ? ` «${pet.title}»` : ""}` : "Mongoliensis Pet",
      subtitle: [
        "Velociraptor anatomy",
        pet?.level !== undefined ? `Level ${pet.level}` : null,
        pet?.deployment ? `Deployment: ${pet.deployment}` : null,
      ]
        .filter(Boolean)
        .join(" · "),
      anatomy: "raptor",
      slots,
      activeSlotId,
      entriesForSelectedSlot,
      notice:
        "Read-only companion loadout sourced from PetItemEquipped events. Items transferred to Mongo leave crawler inventory.",
    };
  }

  const donutGear = inventory.filter(
    (item) =>
      item.owner === "donut" &&
      (item.category === "EQUIPMENT" || item.category === "equipment"),
  );

  const itemsByDonutSlot: Record<"HEAD" | "NECK" | "TORSO" | "FEET", InventoryItem[]> = {
    HEAD: [],
    NECK: [],
    TORSO: [],
    FEET: [],
  };
  for (const item of donutGear) {
    const slotId = resolveDonutSlotId(item);
    if (slotId) itemsByDonutSlot[slotId].push(item);
  }

  const slots: PaperDollSlotNode[] = FELINE_SLOTS.map((def) => {
    const owned = itemsByDonutSlot[def.id];
    const primary = owned[0];
    return {
      id: def.id,
      codeLabel: def.codeLabel,
      partLabel: def.partLabel,
      itemName: primary ? `In bag: ${primary.name}` : undefined,
      extraCount: owned.length > 1 ? owned.length - 1 : undefined,
      rarity: primary ? toPaperDollRarity(primary.rarity) : undefined,
      isOccupied: false,
      side: def.side,
      anchor: def.anchor,
    };
  });

  const defaultSlotId =
    (Object.keys(itemsByDonutSlot) as Array<keyof typeof itemsByDonutSlot>).find(
      (key) => itemsByDonutSlot[key].length > 0,
    ) ?? "FEET";
  const activeSlotId = (FELINE_SLOTS.some((s) => s.id === selectedSlotId)
    ? selectedSlotId
    : defaultSlotId) as "HEAD" | "NECK" | "TORSO" | "FEET";

  const entriesForSelectedSlot: CompanionGearEntry[] = itemsByDonutSlot[activeSlotId].map(
    (item) => ({
      key: item.instanceId,
      name: item.name,
      slotLabel: activeSlotId,
      equippedAtSequence: item.acquiredAtSequence,
      inventoryItem: item,
      note: "Owned in Princess Donut's inventory (equipped status not projected in Carl's HUD).",
    }),
  );

  return {
    subject: "donut",
    title: "Princess Donut",
    subtitle: "Persian feline anatomy · Party leader",
    anatomy: "feline",
    slots,
    activeSlotId,
    entriesForSelectedSlot,
    notice:
      "Carl's HUD does not project live slot-by-slot telemetry for Princess Donut; owned equipment in inventory is listed per slot below.",
  };
}

export function formatEquipmentSlotLabel(
  slot: Pick<DerivedEquipmentSlotPresentation, "observation" | "observedOccupant" | "occupant">,
): string {
  if (slot.observation) {
    return slot.observedOccupant
      ? slot.observedOccupant.name
      : slot.observation.itemInstanceId || "— Empty Slot";
  }
  return slot.occupant ? slot.occupant.name : "— Empty Slot";
}

export function deriveStatDeltaTone(delta: number): PresentationTone {
  if (delta > 0) return "positive";
  if (delta < 0) return "danger";
  return "muted";
}

export function formatUnmetRequirementLines(requirementResult: RequirementResult): string[] {
  return requirementResult.details
    .filter((detail) => !detail.met)
    .map((detail) => `• Requires ${detail.key}: ${detail.required} (Current: ${detail.current})`);
}
