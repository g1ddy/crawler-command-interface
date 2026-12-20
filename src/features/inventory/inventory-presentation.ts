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
  } = input;

  const visibleItems = visibleInventoryItems(inventory, filter, search, sortOrder);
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

  const selectedItemActions: InventoryItemActionCapabilities = {
    canConsume: isLive && Boolean(isConsumable),
    canEquip: isLive && Boolean(isEquipment) && !selectedItem?.isEquipped && selectedItemRequirements.met,
    canUnequip: isLive && Boolean(isEquipment) && Boolean(selectedItem?.isEquipped),
    canToggleLock: isLive && Boolean(selectedItem),
    canDiscard: isLive && Boolean(selectedItem) && !selectedItem?.isEquipped && !selectedItem?.isLocked,
  };

  const inventoryByInstanceId = new Map(inventory.map((item) => [item.instanceId, item]));

  const equippedSummary: EquippedGearSummaryItem[] = Object.entries(equippedSlots)
    .filter((entry): entry is [EquipmentSlot, string] => Boolean(entry[1]))
    .map(([slot, itemId]) => ({
      slot: slot as EquipmentSlot,
      itemInstanceId: itemId,
      itemName: inventoryByInstanceId.get(itemId)?.name ?? "UNKNOWN ITEM",
    }));

  const awardsCount = awards.length;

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
      count = inventory.length;
    } else {
      count = inventory.filter((item) => item.category === cat).length;
    }
    return { id: cat, label: cat, count };
  });

  return {
    items: inventory,
    itemCount: inventory.length,
    categories,
    visibleItems,
    selectedItem,
    selectedItemObservation,
    selectedItemRequirements,
    selectedItemActions,
    equippedSummary,
    awards,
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
