"use client";

import { SessionProvider } from "next-auth/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CircleProvider } from "@/components/circle/circle-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <TooltipProvider delayDuration={150}>
        <CircleProvider>{children}</CircleProvider>
      </TooltipProvider>
    </SessionProvider>
  );
}
