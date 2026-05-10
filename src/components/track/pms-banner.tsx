"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { PMSForecast } from "@/lib/pms-predictor";

export function PMSBanner({ forecast }: { forecast: PMSForecast }) {
  if (!forecast.shouldShow) return null;
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="border-lunara-plum/40 bg-gradient-to-r from-lunara-blush/80 to-lunara-lilac/30">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-lunara-plum mt-0.5" aria-hidden />
            <div>
              <h3 className="font-display text-lg text-lunara-ink">
                Comfort plan: PMS in {forecast.daysUntilPeriod} days
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Past cycles tend to bring{" "}
                <span className="font-medium">{forecast.predictedSymptoms.join(", ")}</span>. Try
                these gentle tweaks today:
              </p>
              <ul className="mt-2 text-sm space-y-1 list-disc pl-5 text-lunara-ink">
                {forecast.comfortPlan.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
