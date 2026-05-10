"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
  custom: boolean;
}

const DEFAULTS: Omit<ChecklistItem, "done">[] = [
  { id: "water", label: "Drink 2L water", custom: false },
  { id: "spf", label: "Apply SPF", custom: false },
  { id: "move", label: "Move for 20 min", custom: false },
  { id: "breath", label: "5 min breathing", custom: false },
  { id: "sleep", label: "In bed by 11pm", custom: false },
];

interface Props {
  initialItems: ChecklistItem[];
}

export function Checklist({ initialItems }: Props) {
  const [items, setItems] = useState<ChecklistItem[]>(
    initialItems.length > 0 ? initialItems : DEFAULTS.map((d) => ({ ...d, done: false }))
  );
  const [newLabel, setNewLabel] = useState("");

  const completion = useMemo(() => {
    if (items.length === 0) return 0;
    return Math.round((items.filter((i) => i.done).length / items.length) * 100);
  }, [items]);

  useEffect(() => {
    const id = setTimeout(() => {
      void fetch("/api/checklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
    }, 400);
    return () => clearTimeout(id);
  }, [items]);

  const toggle = (id: string) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));

  const remove = (id: string) =>
    setItems((prev) => prev.filter((i) => !(i.id === id && i.custom)));

  const add = () => {
    const label = newLabel.trim();
    if (!label) return;
    if (items.length >= 15) {
      toast.error("Keep it gentle — max 15 items.");
      return;
    }
    setItems((prev) => [
      ...prev,
      { id: crypto.randomUUID(), label, done: false, custom: true },
    ]);
    setNewLabel("");
  };

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - completion / 100);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-xl">Today's care</CardTitle>
        <div className="relative h-20 w-20" aria-label={`${completion}% complete`}>
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle cx="50" cy="50" r={radius} fill="none" stroke="#fce7f3" strokeWidth="8" />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="url(#g)"
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
            <defs>
              <linearGradient id="g">
                <stop offset="0%" stopColor="#f9a8d4" />
                <stop offset="100%" stopColor="#9d4e6c" />
              </linearGradient>
            </defs>
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-display text-lg text-lunara-plum">
            {completion}%
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 rounded-2xl border border-lunara-rose/20 bg-white/70 px-4 py-2.5"
          >
            <Checkbox checked={item.done} onCheckedChange={() => toggle(item.id)} />
            <span className={item.done ? "flex-1 line-through text-muted-foreground" : "flex-1"}>
              {item.label}
            </span>
            {item.custom && (
              <button
                aria-label="Remove"
                onClick={() => remove(item.id)}
                className="text-muted-foreground hover:text-red-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
        <div className="flex items-center gap-2 pt-2">
          <Input
            placeholder="Add your own…"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
          />
          <Button size="icon" variant="primary" onClick={add} aria-label="Add item">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
