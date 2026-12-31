import type { CanonCapabilities } from "../../application/capabilities";
import { ROOT_NAVIGATION, type RootView } from "./navigation-model";
import type { PrimaryNavigationContract } from "./navigation-contract";
import styles from "./RootNavigation.module.css";

export interface RootNavigationProps {
  active: RootView;
  set: (view: RootView) => void;
  capabilities: CanonCapabilities;
  onOpenTimeline: () => void;
  onOpenTools: () => void;
  isTimelineOpen?: boolean;
  timelinePanelId?: string;
  contract?: PrimaryNavigationContract;
}

export function RootNavigation({
  active,
  set,
  capabilities,
  onOpenTimeline,
  onOpenTools,
  isTimelineOpen = false,
  timelinePanelId = "timeline-controls-panel",
  contract,
}: RootNavigationProps) {
  const items = contract
    ? contract.items.filter((item) => item.isAvailable || item.isActive)
    : ROOT_NAVIGATION.filter((item) => capabilities[item.id] || active === item.id).map((item) => ({
        id: item.id,
        label: item.label,
        isAvailable: Boolean(capabilities[item.id]),
        isActive: active === item.id,
      }));

  const activeView = contract ? contract.activeView : active;

  return (
    <div className={styles.bar} data-shell-navigation>
      <nav className={styles.navigation} aria-label="Main Navigation">
        {items.map((item) => {
          const badge = "badge" in item ? item.badge : undefined;
          const isLocked = !item.isAvailable;
          const ariaLabel = badge ? `${item.label} · ${badge.label}` : undefined;
          return (
            <button
              key={item.id}
              type="button"
              className={styles.destination}
              aria-pressed={activeView === item.id}
              data-locked={isLocked ? "true" : undefined}
              onClick={() => set(item.id)}
              aria-label={ariaLabel}
            >
              <span>{item.label}</span>
              {isLocked && (
                <span className={styles.lockedTag} aria-hidden="true">
                  LOCKED
                </span>
              )}
              {badge && (
                <span
                  className={`${styles.badge} ${badge.hasActiveAlerts ? styles.alertBadge : ""}`}
                  aria-hidden="true"
                  data-testid={`nav-badge-${item.id}`}
                >
                  {badge.hasActiveAlerts && badge.count === undefined ? "⚠" : badge.hasActiveAlerts && badge.count !== undefined ? `⚠ ${badge.count}` : badge.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      <div className={styles.utilities} role="group" aria-label="Application tools">
        <button
          type="button"
          className={styles.tools}
          onClick={onOpenTimeline}
          aria-label="Open timeline utility"
          aria-expanded={isTimelineOpen}
          aria-controls={timelinePanelId}
          title="Timeline floor navigation, stepping, and diagnostics"
        >
          TIMELINE
        </button>
        <button
          type="button"
          className={styles.tools}
          onClick={onOpenTools}
          aria-label="Open data tools"
          title="Import, export, or reset timeline data"
        >
          ⚙ SYSTEM TOOLS
        </button>
      </div>
    </div>
  );
}
