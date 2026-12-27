import type {
  AttributeName,
  EquippedSlotMap,
  InventoryItem,
  ProjectedItemObservation,
} from "../../../app/domain/types.ts";
import { checkItemRequirements, type RequirementResult } from "../../../app/domain/stats.ts";
import {
  resolveSelectedInventoryItem,
  visibleInventoryItems,
  type InventorySortOrder,
} from "./inventoryItemBrowserModel.ts";
import type { EquipmentSlot } from "../../application/crawler-action-contracts.ts";
import type { AwardHistoryEntry } from "./awardHistory.ts";

export type InventoryOwnerFilter = "carl" | "donut" | "all";

export interface InventoryOwnerTab {
  id: InventoryOwnerFilter;
  label: string;
  count: number;
  visible: boolean;
}

export interface InventoryCategoryPresentation {
  id: string;
  label: string;
  count: number;
}

export interface EquippedGearSummaryItem {
  slot: EquipmentSlot;
  itemInstanceId: string;
  itemName: string;
}

export interface InventoryItemActionCapabilities {
  canConsume: boolean;
  canEquip: boolean;
  canUnequip: boolean;
  canToggleLock: boolean;
  canDiscard: boolean;
}

export interface DerivedInventoryPresentation {
  items: InventoryItem[];
  itemCount: number;
  effectiveOwnerFilter: InventoryOwnerFilter;
  ownerTabs: InventoryOwnerTab[];
  categories: InventoryCategoryPresentation[];
  visibleItems: InventoryItem[];
  selectedItem?: InventoryItem;
  selectedItemObservation?: ProjectedItemObservation;
  selectedItemRequirements: RequirementResult;
  selectedItemActions: InventoryItemActionCapabilities;
  equippedSummary: EquippedGearSummaryItem[];
  awards: AwardHistoryEntry[];
}

export interface DeriveInventoryPresentationInput {
  inventory: InventoryItem[];
  equippedSlots: EquippedSlotMap | Record<string, string | null | undefined>;
  observations: Record<string, ProjectedItemObservation | undefined>;
  crawler: { attributes?: Partial<Record<AttributeName, number>>; level?: number | null; class?: string; race?: string };
  filter: string;
  search: string;
  sortOrder: InventorySortOrder;
  selectedInstanceId: string | null;
  awards?: AwardHistoryEntry[];
  isLive?: boolean;
  ownerFilter?: InventoryOwnerFilter;
}

function normalizedOwner(entry: { owner?: "carl" | "donut" | "party" }): "carl" | "donut" | "party" {
  if (entry.owner === "donut") return "donut";
  if (entry.owner === "party") return "party";
  return "carl";
}

export function deriveInventoryPresentation(
  input: DeriveInventoryPresentationInput,
): DerivedInventoryPresentation {
  const {
    inventory,
    equippedSlots,
    observations,
    crawler,
    filter,
    search,
    sortOrder,
    selectedInstanceId,
    awards = [],
    isLive = true,
    ownerFilter = "carl",
  } = input;

  const carlInventory = inventory.filter((item) => normalizedOwner(item) === "carl");
  const donutInventory = inventory.filter((item) => normalizedOwner(item) === "donut");
  const carlAwards = awards.filter((award) => normalizedOwner(award) === "carl");
  const donutAwards = awards.filter((award) => normalizedOwner(award) === "donut");

  const hasDonutRecords = donutInventory.length > 0 || donutAwards.length > 0;
  const hasNonCarlRecords =
    hasDonutRecords ||
    inventory.some((item) => normalizedOwner(item) === "party") ||
    awards.some((award) => normalizedOwner(award) === "party");
  const effectiveOwnerFilter: InventoryOwnerFilter =
    !hasNonCarlRecords || (ownerFilter === "donut" && !hasDonutRecords)
      ? "carl"
      : ownerFilter;

  const scopedInventory =
    effectiveOwnerFilter === "carl"
      ? carlInventory
      : effectiveOwnerFilter === "donut"
        ? donutInventory
        : inventory;

  const scopedAwards =
    effectiveOwnerFilter === "carl"
      ? carlAwards
      : effectiveOwnerFilter === "donut"
        ? donutAwards
        : awards;

  const ownerTabs: InventoryOwnerTab[] = [
    { id: "carl", label: `CARL (${carlInventory.length})`, count: carlInventory.length, visible: hasNonCarlRecords },
    { id: "donut", label: `DONUT (${donutInventory.length})`, count: donutInventory.length, visible: hasDonutRecords },
    { id: "all", label: `ALL (${inventory.length})`, count: inventory.length, visible: hasNonCarlRecords },
  ];

  const visibleItems = visibleInventoryItems(scopedInventory, filter, search, sortOrder);
  const selectedItem = resolveSelectedInventoryItem(visibleItems, selectedInstanceId);

  const selectedItemRequirements = checkItemRequirements(
    crawler as Parameters<typeof checkItemRequirements>[0],
    selectedItem?.requirements,
  );

  const selectedItemObservation = selectedItem
    ? observations[selectedItem.instanceId]
    : undefined;

  const isConsumable =
    selectedItem?.category === "CONSUMABLES" || selectedItem?.category === "consumable";
  const isEquipment =
    selectedItem?.category === "EQUIPMENT" || selectedItem?.category === "equipment";
  const isCarlOwned = selectedItem !== undefined && normalizedOwner(selectedItem) === "carl";

  const selectedItemActions: InventoryItemActionCapabilities = {
    canConsume: isLive && Boolean(isConsumable) && isCarlOwned,
    canEquip: isLive && Boolean(isEquipment) && isCarlOwned && !selectedItem?.isEquipped && selectedItemRequirements.met,
    canUnequip: isLive && Boolean(isEquipment) && isCarlOwned && Boolean(selectedItem?.isEquipped),
    canToggleLock: isLive && Boolean(selectedItem) && isCarlOwned,
    canDiscard: isLive && Boolean(selectedItem) && isCarlOwned && !selectedItem?.isEquipped && !selectedItem?.isLocked,
  };

  const inventoryByInstanceId = new Map(inventory.map((item) => [item.instanceId, item]));

  const equippedSummary: EquippedGearSummaryItem[] = Object.entries(equippedSlots)
    .filter((entry): entry is [EquipmentSlot, string] => Boolean(entry[1]))
    .map(([slot, itemId]) => ({
      slot: slot as EquipmentSlot,
      itemInstanceId: itemId,
      itemName: inventoryByInstanceId.get(itemId)?.name ?? "UNKNOWN ITEM",
    }));

  const awardsCount = scopedAwards.length;

  const categories = [
    "ALL ITEMS",
    "EQUIPMENT",
    "CONSUMABLES",
    "QUEST ITEMS",
    "CRAFTING",
    ...(awardsCount > 0 || filter === "AWARDS / BOXES" ? ["AWARDS / BOXES"] : []),
  ].map((cat) => {
    let count = 0;
    if (cat === "AWARDS / BOXES") {
      count = awardsCount;
    } else if (cat === "ALL ITEMS") {
      count = scopedInventory.length;
    } else {
      count = scopedInventory.filter((item) => item.category === cat).length;
    }
    return { id: cat, label: cat, count };
  });

  return {
    items: scopedInventory,
    itemCount: scopedInventory.length,
    effectiveOwnerFilter,
    ownerTabs,
    categories,
    visibleItems,
    selectedItem,
    selectedItemObservation,
    selectedItemRequirements,
    selectedItemActions,
    equippedSummary,
    awards: scopedAwards,
  };
}

export function isConsumableItem(item: Pick<InventoryItem, "category"> | undefined): boolean {
  return item?.category === "CONSUMABLES" || item?.category === "consumable";
}

export function isEquipmentItem(item: Pick<InventoryItem, "category"> | undefined): boolean {
  return item?.category === "EQUIPMENT" || item?.category === "equipment";
}

export function formatItemQuantityBadge(item: Pick<InventoryItem, "quantity" | "quantityObject">): string {
  if (item.quantityObject && !item.quantityObject.known) {
    return item.quantityObject.minimum ? `≥${item.quantityObject.minimum}` : "?";
  }
  return String(item.quantity);
}

export function resolveItemDisplayIcon(
  item: Pick<InventoryItem, "category" | "slot" | "icon">,
): string {
  const normalizedSlot = item.slot?.toUpperCase();
  if (normalizedSlot === "HEAD") return "◉";
  if (normalizedSlot === "NECK") return "◎";
  if (normalizedSlot === "TORSO" || normalizedSlot === "UNDERSHIRT" || normalizedSlot === "CHEST") return "◈";
  if (normalizedSlot === "WRISTS" || normalizedSlot === "HANDS") return "◧";
  if (normalizedSlot === "LEGS" || normalizedSlot === "KNEES") return "▥";
  if (normalizedSlot === "FEET" || normalizedSlot === "ANKLES") return "▰";
  if (normalizedSlot === "RING") return "💍";
  if (normalizedSlot === "WEAPON") return "⚔";
  if (item.category === "EQUIPMENT" || item.category === "equipment") return "🛡";
  if (item.category === "CONSUMABLES" || item.category === "consumable") return "🧪";
  if (item.category === "QUEST ITEMS" || item.category === "quest-item") return "🎫";
  if (item.category === "CRAFTING" || item.category === "crafting") return "◆";
  if (item.category === "BOXES" || item.category === "box") return "▣";
  return item.icon || "📦";
}

export function deriveItemInspectorPresentation(
  item: InventoryItem,
  observation: ProjectedItemObservation | undefined,
  requirementResult: RequirementResult,
): {
  isConsumable: boolean;
  isEquipment: boolean;
  observationDetails: string[];
  valueLabel: string;
  stackLabel: string;
  unmetRequirementsSummary: string | null;
} {
  const observationDetails = observation
    ? [
        typeof observation.present === "boolean"
          ? observation.present
            ? "PRESENT"
            : "ABSENT"
          : null,
        observation.quantity?.known ? `QTY ${observation.quantity.value}` : null,
        typeof observation.isEquipped === "boolean"
          ? observation.isEquipped
            ? "EQUIPPED"
            : "UNEQUIPPED"
          : null,
      ].filter((detail): detail is string => detail !== null)
    : [];

  const valueLabel = item.value > 0 ? `${item.value} ⊙` : "NOT SOURCED";
  const stackLabel =
    item.quantityObject && !item.quantityObject.known
      ? item.quantityObject.minimum
        ? `≥${item.quantityObject.minimum} / ${item.maxStack} (Unknown)`
        : `Unknown / ${item.maxStack}`
      : `${item.quantity} / ${item.maxStack}`;

  const unmetDetails = requirementResult.details.filter((detail) => !detail.met);
  const unmetRequirementsSummary =
    !item.isEquipped && !requirementResult.met
      ? `Requirements unmet: ${unmetDetails
          .map((detail) => `${detail.key} ${detail.required} (current: ${detail.current})`)
          .join(", ")}`
      : null;

  return {
    isConsumable: isConsumableItem(item),
    isEquipment: isEquipmentItem(item),
    observationDetails,
    valueLabel,
    stackLabel,
    unmetRequirementsSummary,
  };
}
