import { checkItemRequirements } from "../../../../app/domain/stats.ts";
import type {
  AttributeName,
  CrawlerEvent,
  InventoryItem,
} from "../../../../app/domain/types.ts";
import {
  EQUIPMENT_SLOTS,
  type EquipmentSlot,
} from "../../../application/crawler-action-contracts.ts";

export const LOADOUT_STORAGE_KEY = "crawler_equipment_loadouts_v1";

export interface LoadoutPreset {
  id: string;
  name: string;
  slots: Partial<Record<EquipmentSlot, string | null>>;
  builtIn?: boolean;
  description?: string;
}

export interface EvaluatedLoadoutPreset extends LoadoutPreset {
  occupiedCount: number;
  changedCount: number;
  isActive: boolean;
  missingCount: number;
  statDeltaSummary: string;
  canApply: boolean;
}

function emptySlotRecord(): Record<EquipmentSlot, string | null> {
  return Object.fromEntries(EQUIPMENT_SLOTS.map((slot) => [slot, null])) as Record<
    EquipmentSlot,
    string | null
  >;
}

function normalizeSlotName(raw: string | undefined): EquipmentSlot | null {
  const upper = raw?.trim().toUpperCase();
  if (!upper) return null;
  if (upper === "UNDERSHIRT" || upper === "CHEST") return "TORSO";
  if (upper === "HANDS") return "WRISTS";
  if (upper === "ANKLES") return "FEET";
  return (EQUIPMENT_SLOTS as readonly string[]).includes(upper)
    ? (upper as EquipmentSlot)
    : null;
}

function matchItemSlot(itemSlot: string | undefined, targetSlot: EquipmentSlot): boolean {
  if (!itemSlot) return false;
  return normalizeSlotName(itemSlot) === targetSlot;
}

function isCarlEquipment(item: InventoryItem): boolean {
  const isEquip = item.category === "EQUIPMENT" || item.category === "equipment";
  return isEquip && item.owner !== "donut" && item.owner !== "party";
}

function scoreItemStats(item: InventoryItem | undefined): number {
  if (!item?.stats) return 0;
  let total = 0;
  for (const val of Object.values(item.stats)) {
    if (typeof val === "number" && val > 0) total += val;
  }
  return total;
}

function isItemFullyRemovedQuantity(
  event: Record<string, unknown>,
  trackedQty: Map<string, number>,
  id: string,
): boolean {
  if (event.quantity === undefined) return true;
  const raw = event.quantity;
  const delta =
    typeof raw === "number"
      ? raw
      : typeof raw === "object" && raw !== null && "value" in raw && typeof (raw as { value?: unknown }).value === "number"
        ? (raw as { value: number }).value
        : Number.NaN;
  if (!Number.isFinite(delta)) return true;
  const remaining = (trackedQty.get(id) ?? 1) - delta;
  if (remaining <= 0) {
    trackedQty.delete(id);
    return true;
  }
  trackedQty.set(id, remaining);
  return false;
}

/** Replays canon (non-user-runtime) equip/unequip/removal events to recover the baseline loadout. */
export function deriveCanonBaselineSlots(
  events: readonly CrawlerEvent[] | undefined,
  currentEquippedSlots: Record<string, string | null | undefined>,
): Record<EquipmentSlot, string | null> {
  const result = emptySlotRecord();
  const hasCanonEquipEvents = Boolean(
    events?.some(
      (event) =>
        event.type === "ItemEquipped" &&
        (event as { origin?: string }).origin !== "user-runtime",
    ),
  );

  if (!events || !hasCanonEquipEvents) {
    for (const slot of EQUIPMENT_SLOTS) {
      const legacy = slot === "TORSO" ? currentEquippedSlots.UNDERSHIRT : undefined;
      result[slot] = currentEquippedSlots[slot] ?? legacy ?? null;
    }
    return result;
  }

  const ordered = [...events]
    .filter((event) => (event as { origin?: string }).origin !== "user-runtime")
    .sort((a, b) => a.sequence - b.sequence);
  const trackedQty = new Map<string, number>();

  for (const event of ordered) {
    const record = event as unknown as Record<string, unknown>;
    if (event.type === "ItemAcquired" || event.type === "ItemCrafted") {
      const itemData = (record.item as Record<string, unknown> | undefined) ?? record;
      const id = typeof itemData.instanceId === "string" ? itemData.instanceId : undefined;
      const rawQty = itemData.quantity;
      const qty =
        typeof rawQty === "number"
          ? rawQty
          : typeof rawQty === "object" && rawQty !== null && "value" in rawQty && typeof (rawQty as { value?: unknown }).value === "number"
            ? (rawQty as { value: number }).value
            : 1;
      if (id) trackedQty.set(id, (trackedQty.get(id) ?? 0) + qty);
      continue;
    }

    if (event.type === "ItemEquipped") {
      const instanceId = typeof record.itemInstanceId === "string" ? record.itemInstanceId : undefined;
      if (!instanceId) continue;
      const rawSlot = typeof record.slot === "string" ? record.slot : "SPECIAL";
      const mapped = normalizeSlotName(rawSlot) ?? "SPECIAL";
      for (const slot of EQUIPMENT_SLOTS) {
        if (result[slot] === instanceId) result[slot] = null;
      }
      result[mapped] = instanceId;
      continue;
    }

    if (event.type === "ItemUnequipped") {
      const instanceId = typeof record.itemInstanceId === "string" ? record.itemInstanceId : undefined;
      if (!instanceId) continue;
      for (const slot of EQUIPMENT_SLOTS) {
        if (result[slot] === instanceId) result[slot] = null;
      }
      continue;
    }

    if (event.type === "PetItemEquipped") {
      const instanceId = typeof record.itemInstanceId === "string" ? record.itemInstanceId : undefined;
      if (!instanceId) continue;
      for (const slot of EQUIPMENT_SLOTS) {
        if (result[slot] === instanceId) result[slot] = null;
      }
      trackedQty.delete(instanceId);
      continue;
    }

    if (event.type === "ItemDiscarded" || event.type === "ItemConsumed") {
      const instanceId = typeof record.itemInstanceId === "string" ? record.itemInstanceId : undefined;
      if (!instanceId) continue;
      if (isItemFullyRemovedQuantity(record, trackedQty, instanceId)) {
        for (const slot of EQUIPMENT_SLOTS) {
          if (result[slot] === instanceId) result[slot] = null;
        }
      }
    }
  }

  return result;
}

/** Builds an alternative loadout that swaps in higher positive-stat Carl equipment per slot. */
export function deriveStatMaxLoadoutSlots(
  inventory: readonly InventoryItem[],
  crawler: {
    attributes?: Partial<Record<AttributeName, number>>;
    level?: number | null;
    class?: string;
    race?: string;
  },
  baseSlots: Record<EquipmentSlot, string | null>,
): Record<EquipmentSlot, string | null> {
  const byId = new Map(inventory.map((item) => [item.instanceId, item]));
  const result: Record<EquipmentSlot, string | null> = { ...baseSlots };
  const assignedElsewhere = new Set<string>(
    Object.values(result).filter((id): id is string => Boolean(id)),
  );

  for (const slot of EQUIPMENT_SLOTS) {
    if (slot === "SPECIAL") continue;
    const currentId = result[slot];
    const currentItem = currentId ? byId.get(currentId) : undefined;
    const currentScore = scoreItemStats(currentItem);

    let bestCandidate: InventoryItem | null = null;
    let bestScore = currentScore;

    for (const item of inventory) {
      if (!isCarlEquipment(item)) continue;
      if (!matchItemSlot(item.slot, slot)) continue;
      if (item.instanceId === currentId) continue;
      if (assignedElsewhere.has(item.instanceId)) continue;
      if (!checkItemRequirements(crawler as Parameters<typeof checkItemRequirements>[0], item.requirements).met) {
        continue;
      }
      const candidateScore = scoreItemStats(item);
      if (candidateScore > bestScore) {
        bestScore = candidateScore;
        bestCandidate = item;
      }
    }

    if (bestCandidate) {
      if (currentId) assignedElsewhere.delete(currentId);
      result[slot] = bestCandidate.instanceId;
      assignedElsewhere.add(bestCandidate.instanceId);
    }
  }

  return result;
}

function summarizeNetStatDelta(
  targetSlots: Partial<Record<EquipmentSlot, string | null>>,
  currentSlots: Record<string, string | null | undefined>,
  byId: Map<string, InventoryItem>,
): string {
  const net = new Map<string, number>();

  for (const slot of EQUIPMENT_SLOTS) {
    if (!Object.hasOwn(targetSlots, slot)) continue;
    const legacy = slot === "TORSO" ? currentSlots.UNDERSHIRT : undefined;
    const curId = currentSlots[slot] ?? legacy ?? null;
    const tgtId = targetSlots[slot] ?? null;
    if (curId === tgtId) continue;

    const curStats = curId ? byId.get(curId)?.stats : undefined;
    const tgtStats = tgtId ? byId.get(tgtId)?.stats : undefined;

    if (curStats) {
      for (const [k, v] of Object.entries(curStats)) {
        if (typeof v === "number") net.set(k, (net.get(k) ?? 0) - v);
      }
    }
    if (tgtStats) {
      for (const [k, v] of Object.entries(tgtStats)) {
        if (typeof v === "number") net.set(k, (net.get(k) ?? 0) + v);
      }
    }
  }

  const parts = [...net.entries()]
    .filter(([, value]) => value !== 0)
    .map(([key, value]) => `${value > 0 ? `+${value}` : String(value)} ${key}`);

  return parts.length > 0 ? parts.join(" · ") : "No net stat delta";
}

export function evaluateLoadoutPresets({
  customPresets,
  canonSlots,
  statMaxSlots,
  equippedSlots,
  inventory,
  crawler,
  isLive,
}: {
  customPresets: readonly LoadoutPreset[];
  canonSlots: Record<EquipmentSlot, string | null>;
  statMaxSlots: Record<EquipmentSlot, string | null>;
  equippedSlots: Record<string, string | null | undefined>;
  inventory: readonly InventoryItem[];
  crawler: {
    attributes?: Partial<Record<AttributeName, number>>;
    level?: number | null;
    class?: string;
    race?: string;
  };
  isLive: boolean;
}): EvaluatedLoadoutPreset[] {
  const byId = new Map(inventory.map((item) => [item.instanceId, item]));
  const builtIns: LoadoutPreset[] = [
    {
      id: "builtin-canon-baseline",
      name: "Canon Baseline",
      slots: canonSlots,
      builtIn: true,
      description: "Restores sourced canon gear for this endpoint.",
    },
  ];

  const statMaxDiffers = EQUIPMENT_SLOTS.some(
    (slot) => (statMaxSlots[slot] ?? null) !== (canonSlots[slot] ?? null),
  );
  if (statMaxDiffers) {
    builtIns.push({
      id: "builtin-stat-max",
      name: "Stat-Maxed Alt",
      slots: statMaxSlots,
      builtIn: true,
      description: "Auto-selects higher positive-stat gear per slot.",
    });
  }

  return [...builtIns, ...customPresets].map((preset) => {
    let occupiedCount = 0;
    let changedCount = 0;
    let missingCount = 0;
    let allRequirementsMet = true;

    for (const slot of EQUIPMENT_SLOTS) {
      const legacy = slot === "TORSO" ? equippedSlots.UNDERSHIRT : undefined;
      const curId = equippedSlots[slot] ?? legacy ?? null;
      const hasTarget = Object.hasOwn(preset.slots, slot);
      const tgtId = hasTarget ? (preset.slots[slot] ?? null) : curId;

      if (tgtId) {
        occupiedCount++;
        const item = byId.get(tgtId);
        if (!item || !isCarlEquipment(item)) {
          missingCount++;
        } else if (
          !checkItemRequirements(
            crawler as Parameters<typeof checkItemRequirements>[0],
            item.requirements,
          ).met
        ) {
          allRequirementsMet = false;
        }
      }

      if (hasTarget && tgtId !== curId) {
        changedCount++;
      }
    }

    const isActive = changedCount === 0;
    return {
      ...preset,
      occupiedCount,
      changedCount,
      isActive,
      missingCount,
      statDeltaSummary: isActive
        ? "Matches current gear"
        : summarizeNetStatDelta(preset.slots, equippedSlots, byId),
      canApply: isLive && !isActive && occupiedCount > 0 && missingCount === 0 && allRequirementsMet,
    };
  });
}

export function loadCustomLoadouts(): LoadoutPreset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOADOUT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is LoadoutPreset =>
        Boolean(
          entry &&
            typeof entry === "object" &&
            typeof entry.id === "string" &&
            typeof entry.name === "string" &&
            entry.slots &&
            typeof entry.slots === "object",
        ),
    );
  } catch {
    return [];
  }
}

export function saveCustomLoadouts(presets: readonly LoadoutPreset[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOADOUT_STORAGE_KEY, JSON.stringify(presets));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
