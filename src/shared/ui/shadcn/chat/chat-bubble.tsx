"use client";
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils.ts";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar.tsx";
import { Button } from "../button.tsx";

const chatBubbleVariant = cva(
  "flex items-end gap-2.5 max-w-[min(100%,44rem)] min-w-0 group",
  {
    variants: {
      variant: {
        received: "self-start flex-row",
        sent: "self-end flex-row-reverse",
      },
      layout: {
        default: "",
        ai: "max-w-full w-full items-center",
      },
    },
    defaultVariants: {
      variant: "received",
      layout: "default",
    },
  },
);

export interface ChatBubbleProps
  extends HTMLAttributes<HTMLLIElement>,
    VariantProps<typeof chatBubbleVariant> {
  isCurrent?: boolean;
  children: ReactNode;
}

export function ChatBubble({
  className,
  variant,
  layout,
  isCurrent = false,
  children,
  ...props
}: ChatBubbleProps) {
  return (
    <li
      className={cn(chatBubbleVariant({ variant, layout }), className)}
      data-variant={variant ?? "received"}
      data-current={isCurrent ? "true" : undefined}
      {...props}
    >
      {children}
    </li>
  );
}

export interface ChatBubbleAvatarProps {
  src?: string;
  fallback?: string;
  className?: string;
  isDeceased?: boolean;
}

export function ChatBubbleAvatar({
  src,
  fallback,
  className,
  isDeceased = false,
}: ChatBubbleAvatarProps) {
  return (
    <Avatar
      aria-hidden="true"
      className={cn(
        "border-[color-mix(in_srgb,var(--tone,var(--hud-text-author))_45%,transparent)] bg-[color-mix(in_srgb,var(--tone,var(--hud-text-author))_16%,var(--hud-panel-raised-bg))]",
        isDeceased && "border-dashed opacity-70",
        className,
      )}
    >
      {src && <AvatarImage src={src} alt="" />}
      <AvatarFallback className="bg-transparent text-[var(--tone,var(--hud-text-author))]">
        {fallback}
      </AvatarFallback>
    </Avatar>
  );
}

const chatBubbleMessageVariants = cva(
  "grid gap-1.5 min-w-0 rounded-2xl border border-border bg-muted px-4 py-2.5 transition-colors",
  {
    variants: {
      variant: {
        received:
          "rounded-bl-sm border-s-[3px] border-s-[var(--tone,var(--hud-border-accent))]",
        sent:
          "rounded-br-sm border-e-[3px] border-e-[var(--tone,var(--hud-text-author))] bg-[color-mix(in_srgb,var(--tone,var(--hud-text-author))_10%,var(--hud-panel-sunken-bg))]",
      },
      layout: {
        default: "",
        ai: "w-full rounded-none border-x-0 bg-transparent px-0",
      },
    },
    defaultVariants: {
      variant: "received",
      layout: "default",
    },
  },
);

export interface ChatBubbleMessageProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof chatBubbleMessageVariants> {
  isCurrent?: boolean;
}

export function ChatBubbleMessage({
  className,
  variant,
  layout,
  isCurrent = false,
  children,
  ...props
}: ChatBubbleMessageProps) {
  return (
    <div
      className={cn(
        chatBubbleMessageVariants({ variant, layout }),
        isCurrent && "border-[var(--tone,var(--hud-text-author))] bg-[var(--hud-evidence-current-bg)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface ChatBubbleTimestampProps {
  sequence: number;
  onJump: (sequence: number) => void;
  className?: string;
}

export function ChatBubbleTimestamp({
  sequence,
  onJump,
  className,
}: ChatBubbleTimestampProps) {
  return (
    <Button
      variant="link"
      size="sm"
      onClick={() => onJump(sequence)}
      aria-label={`Jump to sequence #${sequence}`}
      className={cn("tabular-nums", className)}
    >
      SEQ #{sequence}
    </Button>
  );
}
