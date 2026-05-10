import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-lunara-blush text-lunara-plum",
        secondary: "border-transparent bg-lunara-lilac/30 text-lunara-plum",
        outline: "border-lunara-plum/40 text-lunara-plum",
        good: "border-transparent bg-emerald-100 text-emerald-800",
        moderate: "border-transparent bg-amber-100 text-amber-800",
        avoid: "border-transparent bg-rose-100 text-rose-800",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
