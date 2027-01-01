"use client";
import type { HTMLAttributes, ReactNode } from "react";
import styles from "./ChatUI.module.css";

export type ChatBubbleVariant = "sent" | "received";

export interface ChatBubbleProps extends HTMLAttributes<HTMLLIElement> {
  variant?: ChatBubbleVariant;
  isCurrent?: boolean;
  children: ReactNode;
}

/**
 * shadcn-chat inspired ChatBubble primitive adapted to CCI HUD design tokens.
 * Renders as a semantic list item inside ChatMessageList.
 */
export function ChatBubble({
  variant = "received",
  isCurrent = false,
  className = "",
  children,
  ...props
}: ChatBubbleProps) {
  return (
    <li
      className={`${styles.chatBubble} ${
        variant === "sent" ? styles.bubbleSent : styles.bubbleReceived
      } ${isCurrent ? styles.bubbleCurrent : ""} ${className}`.trim()}
      data-variant={variant}
      {...props}
    >
      {children}
    </li>
  );
}

export interface ChatBubbleAvatarProps {
  fallback: string;
  label?: string;
  isDeceased?: boolean;
}

export function ChatBubbleAvatar({
  fallback,
  label,
  isDeceased = false,
}: ChatBubbleAvatarProps) {
  return (
    <span
      className={`${styles.avatar} ${isDeceased ? styles.avatarDeceased : ""}`}
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      {fallback}
    </span>
  );
}

export interface ChatBubbleMessageProps extends HTMLAttributes<HTMLDivElement> {
  variant?: ChatBubbleVariant;
  children: ReactNode;
}

export function ChatBubbleMessage({
  variant = "received",
  className = "",
  children,
  ...props
}: ChatBubbleMessageProps) {
  return (
    <div
      className={`${styles.bubbleMessage} ${
        variant === "sent" ? styles.messageSent : styles.messageReceived
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export interface ChatBubbleTimestampProps {
  sequence: number;
  onJump: (sequence: number) => void;
}

export function ChatBubbleTimestamp({ sequence, onJump }: ChatBubbleTimestampProps) {
  return (
    <button
      type="button"
      className={styles.timestampButton}
      onClick={() => onJump(sequence)}
      aria-label={`Jump to sequence #${sequence}`}
    >
      SEQ #{sequence}
    </button>
  );
}
