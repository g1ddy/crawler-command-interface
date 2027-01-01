import type { CrawlerEvent, InventoryItem, ItemHistoryEntry } from "../../../../app/domain/types.ts";

export interface DerivedCraftingPresentation {
  workstation?: string;
  recipeSource?: string;
  inputsLabel?: string;
}

export interface DerivedItemProvenancePresentation {
  titleUpper: string;
  categorySlotLabel: string;
  sourceLabel: string;
  durabilityLabel?: string;
  statusLabel: string;
  statsSummary?: string;
  crafting?: DerivedCraftingPresentation;
  entries: ItemHistoryEntry[];
  emptyMessage: string;
}

export interface ItemProvenanceOptions {
  selectedSequence?: number;
}

function eventMatchesItemInstance(event: CrawlerEvent, instanceId: string): boolean {
  const payload = event as Record<string, unknown>;
  const itemPayload = payload.item as Record<string, unknown> | undefined;
  return (
    payload.itemInstanceId === instanceId ||
    itemPayload?.instanceId === instanceId ||
    itemPayload?.itemInstanceId === instanceId ||
    payload.instanceId === instanceId
  );
}

function formatEventOccurredAt(event: CrawlerEvent): string {
  const position = event.position as { elapsedSeconds?: number } | undefined;
  if (typeof event.occurred_at === "string" && event.occurred_at.trim().length > 0) {
    return event.occurred_at;
  }
  if (position && typeof position.elapsedSeconds === "number") {
    return `+${position.elapsedSeconds}s from floor start`;
  }
  return "exact time not sourced";
}

function formatSignedStat(key: string, value: number): string {
  return value >= 0 ? `+${value} ${key}` : `${value} ${key}`;
}

function extractCraftingPresentation(matchingEvents: CrawlerEvent[]): DerivedCraftingPresentation | undefined {
  const crafted = matchingEvents.find((e) => e.type === "ItemCrafted") as
    | (CrawlerEvent & {
        crafting?: { workstation?: string; inputs?: string[]; recipeSource?: string };
      })
    | undefined;
  const c = crafted?.crafting;
  if (!c) return undefined;
  const inputsLabel = Array.isArray(c.inputs) && c.inputs.length > 0 ? c.inputs.join(", ") : undefined;
  if (!c.workstation && !c.recipeSource && !inputsLabel) return undefined;
  return {
    workstation: c.workstation,
    recipeSource: c.recipeSource,
    inputsLabel,
  };
}

export function deriveItemProvenancePresentation(
  item: InventoryItem,
  events: CrawlerEvent[],
  options?: ItemProvenanceOptions,
): DerivedItemProvenancePresentation {
  const maxSeq = options?.selectedSequence;
  const matchingEvents = events
    .filter((event) => (maxSeq !== undefined ? event.sequence <= maxSeq : true))
    .filter((event) => eventMatchesItemInstance(event, item.instanceId));

  const entries: ItemHistoryEntry[] = matchingEvents.map((event) => ({
    sequence: event.sequence,
    occurredAt: formatEventOccurredAt(event),
    eventType: event.type,
    description: event.summary,
  }));

  const statusParts = [item.isEquipped ? "EQUIPPED" : "IN STORAGE"];
  if (item.isLocked) statusParts.push("🔒 LOCKED");

  const statEntries = item.stats ? Object.entries(item.stats) : [];
  const statsSummary =
    statEntries.length > 0
      ? statEntries.map(([key, value]) => formatSignedStat(key, Number(value))).join(", ")
      : undefined;

  return {
    titleUpper: item.name.toUpperCase(),
    categorySlotLabel: `${item.category}${item.slot ? ` (${item.slot})` : ""}`,
    sourceLabel: `${item.source} (Seq #${item.acquiredAtSequence})`,
    durabilityLabel: item.durability ? `${item.durability.current} / ${item.durability.max}` : undefined,
    statusLabel: statusParts.join(" · "),
    statsSummary,
    crafting: extractCraftingPresentation(matchingEvents),
    entries,
    emptyMessage: "No recorded historical state changes for this item instance.",
  };
}
