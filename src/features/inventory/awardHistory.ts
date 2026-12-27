import type { CrawlerEvent, InventoryItem } from "../../../app/domain/types";

export type AwardHistoryItem = AwardHistoryEntry;

export type AwardHistoryEntry = {
  id: string;
  name: string;
  rarity: string;
  description: string;
  awardedAtSequence: number;
  achievementTitle: string;
  achievementSequence: number;
  openedAtSequence?: number;
  isInInventory: boolean;
  owner?: "carl" | "donut" | "party";
};

export function deriveAwardHistory(
  events: CrawlerEvent[],
  sequence: number,
  inventory: InventoryItem[]
): AwardHistoryEntry[] {
  const visibleEvents = events.filter((event) => event.sequence <= sequence);
  const eventById = new Map(visibleEvents.map((event) => [event.id, event]));
  const openedByItem = new Map<string, CrawlerEvent>();

  for (const event of visibleEvents) {
    if (
      event.type === "ItemDiscarded" &&
      typeof event.itemInstanceId === "string" &&
      event.reason === "opened" &&
      !openedByItem.has(event.itemInstanceId)
    ) {
      openedByItem.set(event.itemInstanceId, event);
    }
  }

  return visibleEvents
    .filter((event) => event.type === "ItemAcquired")
    .flatMap((event) => {
      const item = event.item as
        | {
            instanceId?: unknown;
            name?: unknown;
            category?: unknown;
            rarity?: unknown;
            description?: unknown;
            owner?: unknown;
          }
        | undefined;

      if (!item || item.category !== "box" || typeof item.instanceId !== "string") return [];
      if (typeof event.causationId !== "string") return [];

      const achievementEvent = eventById.get(event.causationId);
      if (
        !achievementEvent ||
        achievementEvent.type !== "AchievementUnlocked" ||
        achievementEvent.sequence >= event.sequence
      ) {
        return [];
      }

      const achievement = achievementEvent.achievement as { title?: unknown } | undefined;
      if (typeof achievement?.title !== "string" || achievement.title.length === 0) return [];

      const openedBy = openedByItem.get(item.instanceId);
      const openedAtSequence =
        openedBy && openedBy.sequence > event.sequence ? openedBy.sequence : undefined;
      const owner =
        item.owner === "carl" || item.owner === "donut" || item.owner === "party"
          ? item.owner
          : undefined;

      return [
        {
          id: item.instanceId,
          name: typeof item.name === "string" ? item.name : "Awarded Box",
          rarity: typeof item.rarity === "string" ? item.rarity : "unknown",
          description:
            typeof item.description === "string"
              ? item.description
              : "No box details are sourced.",
          awardedAtSequence: event.sequence,
          achievementTitle: achievement.title,
          achievementSequence: achievementEvent.sequence,
          openedAtSequence,
          isInInventory: inventory.some(
            (inventoryItem) => inventoryItem.instanceId === item.instanceId
          ),
          ...(owner ? { owner } : {}),
        },
      ];
    });
}

export function getAwardStatusLabel(award: Pick<AwardHistoryEntry, "openedAtSequence" | "isInInventory">): string {
  if (award.openedAtSequence !== undefined && award.openedAtSequence !== null) return "OPENED";
  if (award.isInInventory) return "IN INVENTORY";
  return "STATUS NOT SOURCED";
}

export function getAwardLedgerDetail(award: Pick<AwardHistoryEntry, "openedAtSequence" | "isInInventory">): string {
  if (award.openedAtSequence !== undefined && award.openedAtSequence !== null) {
    return `Opened at SEQ #${award.openedAtSequence}`;
  }
  if (award.isInInventory) return "Present in selected inventory state";
  return "Later status is not sourced";
}
