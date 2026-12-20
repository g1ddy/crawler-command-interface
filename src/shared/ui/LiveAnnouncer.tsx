"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./LiveAnnouncer.module.css";

const AUTO_DISMISS_MS = 3500;

/**
 * Centralized permanent ARIA live regions mounted outside <main>,
 * paired with a native [popover="manual"] toast surface.
 */
export function LiveAnnouncer({
  politeMessage,
  assertiveMessage,
  toastMessage,
  onDismissToast,
}: {
  politeMessage: string | null;
  assertiveMessage?: string | null;
  toastMessage: string | null;
  onDismissToast: () => void;
}) {
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [prevToast, setPrevToast] = useState<string | null>(toastMessage);
  const [isPaused, setIsPaused] = useState(false);
  const dismissRef = useRef(onDismissToast);

  if (toastMessage !== prevToast) {
    setPrevToast(toastMessage);
    setIsPaused(false);
  }

  useEffect(() => {
    dismissRef.current = onDismissToast;
  }, [onDismissToast]);

  // Synchronize native [popover="manual"] open state with toastMessage
  useEffect(() => {
    const el = popoverRef.current;
    if (!el) return;

    if (toastMessage) {
      if (typeof el.showPopover === "function") {
        try {
          if (!el.matches(":popover-open")) el.showPopover();
        } catch {
          // Graceful fallback if popover state is already transitioning
        }
      }
    } else if (typeof el.hidePopover === "function") {
      try {
        if (el.matches(":popover-open")) el.hidePopover();
      } catch {
        // Ignore if already hidden
      }
    }
  }, [toastMessage]);

  // Auto-dismiss timer that pauses on pointer hover or focus within the toast
  useEffect(() => {
    if (!toastMessage || isPaused) return;
    const timer = window.setTimeout(() => {
      dismissRef.current();
    }, AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [toastMessage, isPaused]);

  return (
    <>
      {/* Permanent live regions exist on initial load outside <main> */}
      <p className="visually-hidden">Screen reader announcements</p>
      <div
        className="visually-hidden"
        aria-live="polite"
        aria-atomic="true"
        data-live-region="polite"
      >
        {politeMessage ?? ""}
      </div>
      <div
        className="visually-hidden"
        aria-live="assertive"
        aria-atomic="true"
        data-live-region="assertive"
      >
        {assertiveMessage ?? ""}
      </div>

      {/* Native manual popover toast region */}
      <div
        role="region"
        aria-label="Notifications"
        className={styles.toastRegion}
      >
        <div
          ref={popoverRef}
          className={styles.toastPopover}
          role="status"
          aria-atomic="true"
          data-toast-open={toastMessage ? "true" : "false"}
          onPointerEnter={() => setIsPaused(true)}
          onPointerLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setIsPaused(false);
            }
          }}
          {...({ popover: "manual" } as Record<string, string>)}
        >
          {toastMessage && (
            <>
              <span className={styles.toastText}>{toastMessage}</span>
              <button
                type="button"
                className={styles.toastDismiss}
                onClick={() => {
                  setIsPaused(false);
                  onDismissToast();
                }}
                aria-label="Dismiss notification"
              >
                ✕
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
