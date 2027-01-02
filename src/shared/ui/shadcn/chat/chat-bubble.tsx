"use client";
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils.ts";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar.tsx";
import { Button } from "../button.tsx";

export type ChatTone = "default" | "emerald" | "teal" | "amber" | "violet" | "sky" | "slate";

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

const avatarToneVariants = cva("", {
  variants: {
    tone: {
      default: "border-primary/45 bg-primary/15 text-primary",
      emerald: "border-emerald-400/45 bg-emerald-400/15 text-emerald-400",
      teal: "border-teal-400/45 bg-teal-400/15 text-teal-400",
      amber: "border-amber-400/45 bg-amber-400/15 text-amber-400",
      violet: "border-violet-400/45 bg-violet-400/15 text-violet-400",
      sky: "border-sky-400/45 bg-sky-400/15 text-sky-400",
      slate: "border-slate-400/45 bg-slate-400/15 text-slate-400",
    },
  },
  defaultVariants: {
    tone: "default",
  },
});

export interface ChatBubbleAvatarProps {
  src?: string;
  fallback?: string;
  tone?: ChatTone;
  className?: string;
  isMuted?: boolean;
}

export function ChatBubbleAvatar({
  src,
  fallback,
  tone = "default",
  className,
  isMuted = false,
}: ChatBubbleAvatarProps) {
  return (
    <Avatar
      aria-hidden="true"
      className={cn(
        avatarToneVariants({ tone }),
        isMuted && "border-dashed opacity-70",
        className,
      )}
    >
      {src && <AvatarImage src={src} alt="" />}
      <AvatarFallback className="bg-transparent text-current">{fallback}</AvatarFallback>
    </Avatar>
  );
}

const chatBubbleMessageVariants = cva(
  "grid gap-1.5 min-w-0 rounded-2xl border border-border bg-muted px-4 py-2.5 transition-colors",
  {
    variants: {
      variant: {
        received: "rounded-bl-sm border-s-[3px]",
        sent: "rounded-br-sm border-e-[3px]",
      },
      tone: {
        default: "border-s-primary border-e-primary",
        emerald: "border-s-emerald-400 border-e-emerald-400",
        teal: "border-s-teal-400 border-e-teal-400",
        amber: "border-s-amber-400 border-e-amber-400",
        violet: "border-s-violet-400 border-e-violet-400",
        sky: "border-s-sky-400 border-e-sky-400",
        slate: "border-s-slate-400 border-e-slate-400",
      },
      layout: {
        default: "",
        ai: "w-full rounded-none border-x-0 bg-transparent px-0",
      },
    },
    compoundVariants: [
      { variant: "sent", tone: "emerald", className: "bg-emerald-400/10" },
      { variant: "sent", tone: "teal", className: "bg-teal-400/10" },
      { variant: "sent", tone: "amber", className: "bg-amber-400/10" },
      { variant: "sent", tone: "violet", className: "bg-violet-400/10" },
      { variant: "sent", tone: "sky", className: "bg-sky-400/10" },
      { variant: "sent", tone: "slate", className: "bg-slate-400/10" },
      { variant: "received", tone: "amber", className: "bg-amber-400/5" },
    ],
    defaultVariants: {
      variant: "received",
      tone: "default",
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
  tone,
  layout,
  isCurrent = false,
  children,
  ...props
}: ChatBubbleMessageProps) {
  return (
    <div
      className={cn(
        chatBubbleMessageVariants({ variant, tone, layout }),
        isCurrent && "border-primary bg-[var(--hud-evidence-current-bg)]",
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
