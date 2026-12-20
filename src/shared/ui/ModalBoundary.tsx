"use client";
import { useEffect, useRef, type ReactNode } from "react";
import styles from "./ModalBoundary.module.css";

/** Native modal <dialog> boundary: browser-managed top layer, inert background, focus return, Esc, and closedby="any" light-dismiss. */
export function ModalBoundary({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const onCloseRef = useRef(onClose);
  const dismissedRef = useRef(false);
  const cleaningUpRef = useRef(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dismissedRef.current = false;
    cleaningUpRef.current = false;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (!dialog.open && typeof dialog.showModal === "function") {
      dialog.showModal();
    }

    // Safari fallback for <dialog closedby="any"> (pointer press + release outside bounding box)
    let cleanupFallback: (() => void) | undefined;
    if (typeof HTMLDialogElement !== "undefined" && !("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (event: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };
      const onPointerDown = (event: PointerEvent) => {
        pressedOutside = isOutside(event);
      };
      const onPointerUp = (event: PointerEvent) => {
        if (pressedOutside && isOutside(event) && !dismissedRef.current) {
          dismissedRef.current = true;
          if (dialog.open && typeof dialog.close === "function") {
            dialog.returnValue = "";
            dialog.close();
          }
          onCloseRef.current();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      cleaningUpRef.current = true;
      cleanupFallback?.();
      if (dialog.open && typeof dialog.close === "function") {
        dialog.returnValue = "";
        dialog.close();
      }
      // React detaches the DOM node before running effect cleanup, which prevents native
      // close() from restoring focus on parent-driven unmounts; restore only if focus fell to body.
      if (
        previouslyFocused?.isConnected &&
        (!document.activeElement || document.activeElement === document.body)
      ) {
        previouslyFocused.focus();
      }
    };
  }, []);

  const requestDismiss = () => {
    if (cleaningUpRef.current || dismissedRef.current) return;
    dismissedRef.current = true;
    const dialog = dialogRef.current;
    // Close natively while still connected in the live DOM so browser focus return runs cleanly.
    if (dialog?.open && typeof dialog.close === "function") {
      dialog.returnValue = "";
      dialog.close();
    }
    onCloseRef.current();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label={label}
      onCancel={(event) => {
        // Prevent bubbling to parent <dialog> in nested modal stacks and let React control unmount timing.
        event.preventDefault();
        event.stopPropagation();
        requestDismiss();
      }}
      onClose={(event) => {
        event.stopPropagation();
        const dialog = event.currentTarget;
        // Ignore stale queued "close" events that arrive after the dialog has reopened
        // (e.g. React StrictMode double-effect or rapid close()/showModal()).
        if (dialog.open) return;
        dialog.returnValue = "";
        requestDismiss();
      }}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      {children}
    </dialog>
  );
}
