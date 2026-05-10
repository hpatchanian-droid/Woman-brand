"use client";

import { Toaster as SonnerToaster, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
  return (
    <SonnerToaster
      position="top-center"
      toastOptions={{
        classNames: {
          toast:
            "rounded-2xl border border-lunara-rose/30 bg-white text-lunara-ink shadow-lg",
          description: "text-muted-foreground",
        },
      }}
      {...props}
    />
  );
}
