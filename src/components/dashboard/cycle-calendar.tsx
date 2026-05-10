"use client";

import { useMemo, useState } from "react";
import { Calendar, type DayMeta } from "@/components/ui/calendar";
import type { PhaseInfo } from "@/lib/phase-utils";
import { isSameDay } from "@/lib/utils";

interface Props {
  info: PhaseInfo;
  lastPeriodStart: Date | null;
}

export function CycleCalendar({ info, lastPeriodStart }: Props) {
  const [month, setMonth] = useState(new Date());

  const meta = useMemo<DayMeta[]>(() => {
    const out: DayMeta[] = [];
    const today = new Date();
    if (lastPeriodStart) {
      // Render previous, current, and next predicted period spans
      for (let cycleOffset = -1; cycleOffset <= 2; cycleOffset++) {
        const start = new Date(lastPeriodStart);
        start.setDate(start.getDate() + cycleOffset * info.cycleLength);
        const isFuture = start > today;
        for (let d = 0; d < info.periodDuration; d++) {
          const date = new Date(start);
          date.setDate(start.getDate() + d);
          out.push({ date, variant: isFuture ? "predicted" : "menstrual" });
        }
        // Fertile window
        for (let d = info.cycleLength - 18; d <= info.cycleLength - 13; d++) {
          const date = new Date(start);
          date.setDate(start.getDate() + d);
          // Skip days already marked as menstrual
          if (out.some((m) => isSameDay(m.date, date))) continue;
          out.push({ date, variant: "fertile" });
        }
        // Ovulation day
        const ov = new Date(start);
        ov.setDate(start.getDate() + (info.cycleLength - 14));
        // Replace fertile mark
        const idx = out.findIndex((m) => isSameDay(m.date, ov));
        if (idx >= 0) out[idx] = { date: ov, variant: "ovulation" };
        else out.push({ date: ov, variant: "ovulation" });
      }
    }
    return out;
  }, [info.cycleLength, info.periodDuration, lastPeriodStart]);

  return <Calendar month={month} onMonthChange={setMonth} meta={meta} />;
}
