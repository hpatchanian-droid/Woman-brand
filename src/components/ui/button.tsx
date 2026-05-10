"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-lunara-plum text-white hover:bg-lunara-plum/90 shadow-sm",
        primary:
          "bg-gradient-to-r from-lunara-rose to-lunara-plum text-white hover:opacity-90 shadow-md",
        outline:
          "border border-lunara-plum/30 bg-transparent text-lunara-plum hover:bg-lunara-blush",
        ghost: "hover:bg-lunara-blush text-lunara-ink",
        link: "text-lunara-plum underline-offset-4 hover:underline",
        destructive: "bg-red-500 text-white hover:bg-red-600",
        secondary: "bg-lunara-blush text-lunara-ink hover:bg-lunara-rose/40",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 px-4",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
