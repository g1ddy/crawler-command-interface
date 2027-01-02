"use client";
import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils.ts";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[0.6875rem] uppercase tracking-wider transition-colors",
  {
    variants: {
      variant: {
        default: "border-border bg-secondary text-primary",
        secondary: "border-border bg-muted text-muted-foreground",
        outline: "border-border bg-transparent text-foreground",
      },
      tone: {
        default: "",
        emerald: "border-emerald-400/40 bg-emerald-400/15 text-emerald-400",
        teal: "border-teal-400/40 bg-teal-400/15 text-teal-400",
        amber: "border-amber-400/40 bg-amber-400/15 text-amber-400",
        violet: "border-violet-400/40 bg-violet-400/15 text-violet-400",
        sky: "border-sky-400/40 bg-sky-400/15 text-sky-400",
        slate: "border-slate-400/40 bg-slate-400/15 text-slate-400",
      },
    },
    defaultVariants: {
      variant: "default",
      tone: "default",
    },
  },
);

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, tone }), className)} {...props} />;
}
