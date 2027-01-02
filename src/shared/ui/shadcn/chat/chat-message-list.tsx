"use client";
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils.ts";

export interface ChatMessageListProps {
  ariaLabel: string;
  className?: string;
  children: ReactNode;
}

export function ChatMessageList({
  ariaLabel,
  className,
  children,
}: ChatMessageListProps) {
  return (
    <div
      className={cn(
        "grid max-h-[36rem] overflow-y-auto overscroll-contain pe-1 [scrollbar-gutter:stable]",
        className,
      )}
    >
      <ol
        className="m-0 flex list-none flex-col gap-4 p-0 py-1"
        role="list"
        aria-label={ariaLabel}
      >
        {children}
      </ol>
    </div>
  );
}
