"use client";

import * as React from "react";
import { addMonths, format, getDay, getDaysInMonth, isSameMonth, startOfMonth, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";
import { isSameDay } from "@/lib/utils";

export type DayMeta = {
  date: Date;
  variant?: "menstrual" | "fertile" | "ovulation" | "today" | "predicted";
  label?: string;
};

interface CalendarProps {
  month: Date;
  onMonthChange?: (d: Date) => void;
  selected?: Date;
  onSelect?: (d: Date) => void;
  meta?: DayMeta[];
  className?: string;
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export function Calendar({ month, onMonthChange, selected, onSelect, meta = [], className }: CalendarProps) {
  const startDay = getDay(startOfMonth(month));
  const daysInMonth = getDaysInMonth(month);
  const cells: Array<Date | null> = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(month.getFullYear(), month.getMonth(), d));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const metaFor = (date: Date) => meta.find((m) => isSameDay(m.date, date));
  const today = new Date();

  return (
    <div className={cn("rounded-3xl bg-white/70 p-4 backdrop-blur-sm border border-lunara-rose/30", className)}>
      <div className="flex items-center justify-between mb-3">
        <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => onMonthChange?.(subMonths(month, 1))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <p className="font-display text-lg text-lunara-ink">{format(month, "MMMM yyyy")}</p>
        <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => onMonthChange?.(addMonths(month, 1))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-xs text-muted-foreground mb-1">
        {WEEKDAYS.map((d, i) => (
          <div key={i} className="text-center font-medium">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((date, i) => {
          if (!date) return <div key={i} className="h-10" />;
          const m = metaFor(date);
          const isToday = isSameDay(date, today);
          const isSelected = selected ? isSameDay(date, selected) : false;
          const inMonth = isSameMonth(date, month);

          let variantClass = "bg-white/60 hover:bg-lunara-blush";
          if (m?.variant === "menstrual") variantClass = "bg-lunara-plum text-white hover:bg-lunara-plum/90";
          else if (m?.variant === "fertile") variantClass = "bg-lunara-sage/40 text-lunara-ink hover:bg-lunara-sage/60";
          else if (m?.variant === "ovulation") variantClass = "bg-lunara-rose text-white hover:bg-lunara-rose/90";
          else if (m?.variant === "predicted") variantClass = "bg-lunara-plum/20 text-lunara-plum hover:bg-lunara-plum/30 border border-dashed border-lunara-plum/60";

          return (
            <button
              key={i}
              type="button"
              aria-label={format(date, "PPP")}
              onClick={() => onSelect?.(date)}
              className={cn(
                "h-10 w-full rounded-xl text-sm font-medium transition-all",
                variantClass,
                !inMonth && "opacity-30",
                isToday && "ring-2 ring-lunara-rose animate-glow",
                isSelected && "ring-2 ring-lunara-plum"
              )}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3 mt-4 text-xs text-muted-foreground">
        <Legend swatch="bg-lunara-plum" label="Period" />
        <Legend swatch="bg-lunara-sage/60" label="Fertile" />
        <Legend swatch="bg-lunara-rose" label="Ovulation" />
        <Legend swatch="bg-lunara-plum/30 border border-dashed border-lunara-plum/60" label="Predicted" />
      </div>
    </div>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={cn("inline-block h-3 w-3 rounded-full", swatch)} />
      <span>{label}</span>
    </div>
  );
}
