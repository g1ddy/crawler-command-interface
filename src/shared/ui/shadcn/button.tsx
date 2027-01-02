"use client";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/utils.ts";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 rounded font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "border border-primary/50 bg-primary/15 text-foreground hover:bg-primary/25",
        ghost: "border-0 bg-transparent text-primary hover:bg-accent",
        outline: "border border-border bg-muted text-foreground hover:bg-accent hover:border-ring",
        link: "border-0 bg-transparent text-primary underline underline-offset-2 hover:bg-accent",
      },
      size: {
        default: "min-h-11 px-3 py-1.5",
        sm: "min-h-11 px-2 py-1",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
