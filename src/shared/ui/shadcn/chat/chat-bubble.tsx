"use client";
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils.ts";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar.tsx";
import { Button } from "../button.tsx";

const chatBubbleVariant = cva(
  "flex items-end gap-2.5 max-w-[min(100%,44rem)] min-w-0",
  {
    variants: {
      variant: {
        received: "self-start flex-row",
        sent: "self-end flex-row-reverse",
      },
    },
    defaultVariants: {
      variant: "received",
    },
  },
);

export interface ChatBubbleProps
  extends HTMLAttributes<HTMLLIElement>,
    VariantProps<typeof chatBubbleVariant> {
  children: ReactNode;
}

export function ChatBubble({ className, variant, children, ...props }: ChatBubbleProps) {
  return (
    <li
      className={cn(chatBubbleVariant({ variant }), className)}
      data-variant={variant ?? "received"}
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
}

export function ChatBubbleAvatar({ src, fallback, className }: ChatBubbleAvatarProps) {
  return (
    <Avatar aria-hidden="true" className={className}>
      {src && <AvatarImage src={src} alt="" />}
      <AvatarFallback>{fallback}</AvatarFallback>
    </Avatar>
  );
}

const chatBubbleMessageVariants = cva(
  "grid gap-1.5 min-w-0 rounded-2xl border px-4 py-2.5 transition-colors",
  {
    variants: {
      variant: {
        received: "rounded-bl-sm border-border bg-muted text-foreground",
        sent: "rounded-br-sm border-primary/40 bg-primary/10 text-foreground",
      },
    },
    defaultVariants: {
      variant: "received",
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
  isCurrent = false,
  children,
  ...props
}: ChatBubbleMessageProps) {
  return (
    <div
      className={cn(
        chatBubbleMessageVariants({ variant }),
        isCurrent && "border-primary bg-accent",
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

export function ChatBubbleTimestamp({ sequence, onJump, className }: ChatBubbleTimestampProps) {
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
