import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ring-offset-background",
  {
    variants: {
      variant: {
        neutral:
          "border-border bg-[color:var(--hover)] text-foreground",
        success:
          "border-transparent bg-success text-success-foreground",
        danger:
          "border-transparent bg-danger text-destructive-foreground",
        warning:
          "border-transparent bg-warning text-foreground",
        info:
          "border-transparent bg-info text-primary-foreground",
        outline:
          "border-border text-foreground",
        default:
          "border-border bg-[color:var(--hover)] text-foreground",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground",
        destructive:
          "border-transparent bg-danger text-destructive-foreground",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

