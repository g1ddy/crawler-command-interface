import { useMemo, useState } from "react";
import {
  deriveNotificationFilterTabs,
  filterNotifications,
  type DerivedNotificationsPresentation,
  type NotificationFilter,
} from "./public";
import { FeatureHeader } from "../../shared/ui/FeatureHeader.tsx";
import { Panel } from "../../shared/ui/Panel";
import styles from "./NotificationsView.module.css";

export function NotificationsView({
  presentation,
  onNavigateToSequence,
}: {
  presentation: DerivedNotificationsPresentation;
  onNavigateToSequence: (sequence: number) => void;
}) {
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const sequence = presentation.sequence;

  const filterTabs = useMemo(
    () => deriveNotificationFilterTabs(presentation.notifications),
    [presentation.notifications],
  );

  const effectiveFilter: NotificationFilter = filterTabs.some((tab) => tab.id === filter)
    ? filter
    : "all";

  const visibleNotifications = useMemo(
    () => filterNotifications(presentation.notifications, effectiveFilter),
    [presentation.notifications, effectiveFilter],
  );

  const filterOptions = filterTabs.map((tab) => ({
    id: tab.id,
    label: tab.label,
    active: effectiveFilter === tab.id,
    onSelect: () => setFilter(tab.id),
  }));

  return (
    <section className={styles.viewContent}>
      <FeatureHeader
        eyebrow="SYSTEM NOTICES"
        title="NOTIFICATIONS"
        filters={filterOptions}
        filtersLabel="Filter notifications by category"
        trailing={<b className={styles.countBadge}>{presentation.badgeLabel}</b>}
      />
      {!presentation.hasNotifications ? (
        <Panel title="NO NOTIFICATIONS">
          <p className={styles.emptyText}>
            No system notifications have been delivered up to sequence #{sequence}.
          </p>
        </Panel>
      ) : (
        <div className={styles.noticesList}>
          {visibleNotifications.map((item) => (
            <div
              className={`${styles.noticeCard} ${
                item.isAuthoredAtCurrentSequence ? styles.currentDelivery : ""
              }`}
              key={item.id}
            >
              <span className={styles.noticeIcon} aria-hidden="true">
                {item.icon}
              </span>
              <div className={styles.noticeBody}>
                <p className={styles.eyebrow}>
                  {item.kind.toUpperCase()} · {item.severity.toUpperCase()} ·{" "}
                  <button
                    type="button"
                    className={styles.sequenceLink}
                    onClick={() => onNavigateToSequence(item.sequence)}
                    aria-label={`Jump to sequence #${item.sequence}`}
                  >
                    SEQ #{item.sequence}
                  </button>
                </p>
                <h2>{item.title}</h2>
                <p>{item.message}</p>
                {item.formattedRewards && item.formattedRewards.length > 0 && (
                  <ul className={styles.rewardsList} aria-label="Achievement rewards">
                    {item.formattedRewards.map((reward, index) => (
                      <li key={`${reward.kind}-${index}`}>
                        <strong>{reward.kind}</strong>
                        {reward.detail}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
