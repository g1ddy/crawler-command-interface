"use client";
import type { CapabilityUnlockBoundary } from "../application/capabilities";
import { FeatureHeader } from "../shared/ui/FeatureHeader";
import { Panel } from "../shared/ui/Panel";
import { ROOT_NAVIGATION, type RootView } from "./navigation/public";
import styles from "./LockedTabPlaceholder.module.css";

const VIEW_LABELS: Record<RootView, string> = Object.fromEntries(
  ROOT_NAVIGATION.map((item) => [item.id, item.label]),
) as Record<RootView, string>;

function formatStoryPosition(unlock: CapabilityUnlockBoundary): string | null {
  const parts: string[] = [];
  if (typeof unlock.floor === "number") {
    parts.push(`Floor ${unlock.floor}`);
  }
  if (typeof unlock.book === "number" && typeof unlock.chapter === "number") {
    parts.push(`Book ${unlock.book}, Ch. ${unlock.chapter}`);
  } else if (typeof unlock.book === "number") {
    parts.push(`Book ${unlock.book}`);
  } else if (typeof unlock.chapter === "number") {
    parts.push(`Ch. ${unlock.chapter}`);
  }
  return parts.length > 0 ? parts.join(" · ") : null;
}

export interface LockedTabPlaceholderProps {
  view: RootView;
  sequence: number;
  unlock: CapabilityUnlockBoundary | null;
  onNavigateToSequence: (sequence: number) => void;
  onSelectView: (view: RootView) => void;
}

export function LockedTabPlaceholder({
  view,
  sequence,
  unlock,
  onNavigateToSequence,
  onSelectView,
}: LockedTabPlaceholderProps) {
  const title = VIEW_LABELS[view];
  const storyPosition = unlock ? formatStoryPosition(unlock) : null;

  return (
    <section
      className={styles.wrapper}
      aria-label={`${title} not yet unlocked`}
      data-testid="locked-tab-placeholder"
      data-locked-view={view}
    >
      <FeatureHeader
        eyebrow={`LOCKED AT SEQ #${sequence}`}
        title={title}
      />

      <Panel title="NOT YET UNLOCKED" className={styles.panel}>
        {view === "workshop" && (
          <blockquote className={styles.message}>
            “You may only access this menu when you&apos;re standing in front of a Sapper&apos;s Table. You may purchase this workbench from a Safe Room store.”
          </blockquote>
        )}
        {view === "cookbook" && (
          <blockquote className={styles.message}>
            “The Dungeon Anarchist&apos;s Cookbook (25th Edition) remains hidden until selected from the Floor 4 Prize Carousel and revealed via the Escape Plan skill.”
          </blockquote>
        )}
        <p className={styles.message}>
          {unlock
            ? `${title} has not unlocked yet at SEQ #${sequence}. Scrub forward to SEQ #${unlock.sequence} or jump directly to its unlock event.`
            : `${title} has not unlocked at SEQ #${sequence} in the current timeline.`}
        </p>

        {unlock && (
          <dl className={styles.meta}>
            <div>
              <dt>UNLOCKS AT</dt>
              <dd>SEQ #{unlock.sequence}</dd>
            </div>
            {storyPosition && (
              <div>
                <dt>STORY POSITION</dt>
                <dd>{storyPosition}</dd>
              </div>
            )}
            {unlock.summary && (
              <div className={styles.summaryRow}>
                <dt>UNLOCK EVENT</dt>
                <dd>{unlock.summary}</dd>
              </div>
            )}
          </dl>
        )}

        <div className={styles.actions}>
          {unlock && (
            <button
              type="button"
              className={styles.primaryAction}
              onClick={() => onNavigateToSequence(unlock.sequence)}
            >
              JUMP TO UNLOCK (SEQ #{unlock.sequence})
            </button>
          )}
          <button
            type="button"
            className={styles.secondaryAction}
            onClick={() => onSelectView("crawler")}
          >
            VIEW CRAWLER
          </button>
        </div>
      </Panel>
    </section>
  );
}
