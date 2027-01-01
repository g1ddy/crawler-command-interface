"use client";
import type { ReactNode } from "react";
import styles from "./ChatUI.module.css";

export interface ChatMessageListProps {
  ariaLabel: string;
  children: ReactNode;
}

/**
 * shadcn-chat inspired scrollable ChatMessageList container adapted to CCI HUD tokens.
 */
export function ChatMessageList({ ariaLabel, children }: ChatMessageListProps) {
  return (
    <div className={styles.messageListScroll}>
      <ol className={styles.messageList} role="list" aria-label={ariaLabel}>
        {children}
      </ol>
    </div>
  );
}
