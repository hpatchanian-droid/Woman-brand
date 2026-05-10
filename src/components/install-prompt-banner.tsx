"use client";

import { Download, X } from "lucide-react";
import { useState } from "react";
import { useInstallPrompt } from "@/hooks/use-install-prompt";
import { Button } from "@/components/ui/button";

export function InstallPromptBanner() {
  const { canInstall, promptInstall } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(false);
  if (!canInstall || dismissed) return null;
  return (
    <div className="fixed bottom-20 md:bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-full bg-white shadow-lg border border-lunara-rose/30 px-4 py-2">
      <Download className="h-4 w-4 text-lunara-plum" aria-hidden />
      <span className="text-sm">Install Lunara on your device</span>
      <Button size="sm" variant="primary" onClick={promptInstall}>Install</Button>
      <button
        aria-label="Dismiss install prompt"
        onClick={() => setDismissed(true)}
        className="text-muted-foreground hover:text-lunara-ink"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
