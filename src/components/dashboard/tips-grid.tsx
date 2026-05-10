"use client";

import { motion } from "framer-motion";
import type { PhaseTip } from "@prisma/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { TipCategory } from "@/lib/tips";

const CATEGORY_LABEL: Record<TipCategory, string> = {
  skincare: "Skincare",
  nutrition: "Nutrition",
  fitness: "Movement",
  mindfulness: "Mind",
};

interface Props {
  tips: Record<TipCategory, PhaseTip | null>;
}

export function TipsGrid({ tips }: Props) {
  const entries = (Object.entries(tips) as Array<[TipCategory, PhaseTip | null]>).filter(
    ([, t]) => t !== null
  );
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {entries.map(([cat, tip], i) => (
        <motion.div
          key={cat}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <Card className="h-full">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-2">
                <Badge>{CATEGORY_LABEL[cat]}</Badge>
                <span className="text-2xl" aria-hidden>{tip!.emoji}</span>
              </div>
              <h3 className="font-display text-lg text-lunara-ink mb-1">{tip!.title}</h3>
              <p className="text-sm text-muted-foreground">{tip!.body}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
