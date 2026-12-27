import type { CrawlerNotification } from "../../../app/domain/notifications.ts";
import type { NotificationKind } from "../../../app/domain/types.ts";

export type { CrawlerNotification } from "../../../app/domain/notifications.ts";
export type NotificationFilter = "all" | "alerts" | NotificationKind;

export interface NotificationFilterTab {
  id: NotificationFilter;
  label: string;
  count: number;
}

export interface DerivedNotificationReward { kind: string; detail: string; }
export interface DerivedNotificationItem extends CrawlerNotification { icon: string; formattedRewards?: DerivedNotificationReward[]; isAuthoredAtCurrentSequence: boolean; }
export interface DerivedNotificationsPresentation {
  sequence: number;
  totalCount: number;
  currentSequenceNotificationCount: number;
  badgeLabel: string;
  hasNotifications: boolean;
  hasActiveAlerts: boolean;
  latestNotificationTitle?: string;
  latestNotificationMessage?: string;
  notifications: DerivedNotificationItem[];
}

function getNotificationIcon(kind: NotificationKind): string {
  switch (kind) {
    case "achievement":
      return "🏆";
    case "progression":
      return "⬆";
    case "quest":
      return "📜";
    case "skill":
      return "⚡";
    case "reward":
      return "🎁";
    case "system":
    case "floor":
    default:
      return "◈";
  }
}

const KIND_FILTER_ORDER: readonly NotificationKind[] = [
  "achievement",
  "quest",
  "progression",
  "skill",
  "reward",
  "system",
  "floor",
];

export function deriveNotificationFilterTabs(
  items: readonly DerivedNotificationItem[],
): NotificationFilterTab[] {
  if (items.length === 0) return [];
  const tabs: NotificationFilterTab[] = [
    { id: "all", label: `ALL (${items.length})`, count: items.length },
  ];
  const alertCount = items.filter(
    (item) => item.severity === "warning" || item.severity === "critical",
  ).length;
  if (alertCount > 0) {
    tabs.push({ id: "alerts", label: `ALERTS (${alertCount})`, count: alertCount });
  }
  for (const kind of KIND_FILTER_ORDER) {
    const count = items.filter((item) => item.kind === kind).length;
    if (count > 0) {
      tabs.push({ id: kind, label: `${kind.toUpperCase()} (${count})`, count });
    }
  }
  return tabs;
}

export function filterNotifications(
  items: readonly DerivedNotificationItem[],
  filter: NotificationFilter,
): DerivedNotificationItem[] {
  if (filter === "all") return [...items];
  if (filter === "alerts") {
    return items.filter(
      (item) => item.severity === "warning" || item.severity === "critical",
    );
  }
  return items.filter((item) => item.kind === filter);
}

export function deriveNotificationPresentation({
  notifications,
  sequence,
}: {
  notifications: CrawlerNotification[];
  sequence: number;
}): DerivedNotificationsPresentation {
  const items = notifications.map((item) => ({
    ...item,
    icon: getNotificationIcon(item.kind),
    formattedRewards: item.rewards?.map((reward) => {
      const detail = [reward.boxType, reward.rarity, reward.amount, reward.description]
        .filter((value) => value !== undefined)
        .map(String)
        .join(" · ");
      return { kind: reward.kind.toUpperCase(), detail: detail ? ` · ${detail}` : "" };
    }),
    isAuthoredAtCurrentSequence: item.sequence === sequence,
  }));
  const totalCount = items.length;
  const currentSequenceNotificationCount = items.filter(
    (item) => item.isAuthoredAtCurrentSequence
  ).length;
  const hasActiveAlerts = items.some(
    (item) => item.severity === "warning" || item.severity === "critical",
  );
  const latestNotificationTitle = items[0]?.title;
  const latestNotificationMessage = items[0]?.message;

  return {
    sequence,
    totalCount,
    currentSequenceNotificationCount,
    badgeLabel: `${totalCount} ${totalCount === 1 ? "NOTICE" : "NOTICES"}`,
    hasNotifications: totalCount > 0,
    hasActiveAlerts,
    latestNotificationTitle,
    latestNotificationMessage,
    notifications: items,
  };
}
