"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { safeJsonParse } from "@/lib/utils";

export const SYMPTOMS = [
  { value: "cramps", label: "Cramps" },
  { value: "bloating", label: "Bloating" },
  { value: "fatigue", label: "Fatigue" },
  { value: "headache", label: "Headache" },
  { value: "mood-swings", label: "Mood swings" },
  { value: "tender-breasts", label: "Tender breasts" },
  { value: "acne", label: "Acne" },
  { value: "anxiety", label: "Anxiety" },
  { value: "low-libido", label: "Low libido" },
  { value: "high-libido", label: "High libido" },
];

const MOODS = [
  { value: 1, emoji: "😞", label: "Low" },
  { value: 2, emoji: "😕", label: "Off" },
  { value: 3, emoji: "🙂", label: "Okay" },
  { value: 4, emoji: "😊", label: "Good" },
  { value: 5, emoji: "✨", label: "Radiant" },
];

export interface DailyLogDTO {
  date: string;
  mood: number;
  symptoms: string;
  cravings: string;
  notes: string;
}

interface Props {
  initial: DailyLogDTO | null;
}

export function MoodTracker({ initial }: Props) {
  const router = useRouter();
  const [date, setDate] = useState(initial ? initial.date.slice(0, 10) : format(new Date(), "yyyy-MM-dd"));
  const [mood, setMood] = useState(initial?.mood ?? 3);
  const [symptoms, setSymptoms] = useState<string[]>(
    initial ? safeJsonParse<string[]>(initial.symptoms, []) : []
  );
  const [cravings, setCravings] = useState(initial?.cravings ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [saving, setSaving] = useState(false);

  // Reload when date changes
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await fetch(`/api/track?date=${date}`);
      if (!res.ok) return;
      const body = (await res.json()) as { log: DailyLogDTO | null };
      if (cancelled) return;
      if (body.log) {
        setMood(body.log.mood);
        setSymptoms(safeJsonParse<string[]>(body.log.symptoms, []));
        setCravings(body.log.cravings);
        setNotes(body.log.notes);
      } else {
        setMood(3);
        setSymptoms([]);
        setCravings("");
        setNotes("");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [date]);

  const toggleSymptom = (s: string) =>
    setSymptoms((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, mood, symptoms, cravings, notes }),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error("Could not save");
      return;
    }
    toast.success("Saved");
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>How are you, today?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label htmlFor="track-date">Date</Label>
          <Input id="track-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} max={format(new Date(), "yyyy-MM-dd")} />
        </div>
        <div>
          <Label className="mb-2 block">Mood</Label>
          <div className="flex gap-2 flex-wrap">
            {MOODS.map((m) => (
              <motion.button
                key={m.value}
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={() => setMood(m.value)}
                aria-label={m.label}
                className={`flex flex-col items-center w-16 rounded-2xl border px-3 py-2 transition-all ${mood === m.value ? "bg-lunara-blush border-lunara-plum" : "border-lunara-rose/30 bg-white/70 hover:bg-lunara-blush/40"}`}
              >
                <span className="text-2xl">{m.emoji}</span>
                <span className="text-xs">{m.label}</span>
              </motion.button>
            ))}
          </div>
        </div>
        <div>
          <Label className="mb-2 block">Symptoms</Label>
          <div className="grid grid-cols-2 gap-2">
            {SYMPTOMS.map((s) => (
              <label key={s.value} className="flex items-center gap-2 rounded-2xl border border-lunara-rose/30 px-3 py-2 cursor-pointer hover:bg-lunara-blush/40">
                <Checkbox checked={symptoms.includes(s.value)} onCheckedChange={() => toggleSymptom(s.value)} />
                <span>{s.label}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <Label htmlFor="track-cravings">Cravings</Label>
          <Input id="track-cravings" value={cravings} onChange={(e) => setCravings(e.target.value)} placeholder="Dark chocolate, salty popcorn…" />
        </div>
        <div>
          <Label htmlFor="track-notes">Notes</Label>
          <Textarea id="track-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="A line about how today felt." />
        </div>
        <Button variant="primary" onClick={save} disabled={saving} className="w-full">
          {saving ? "Saving…" : "Save"}
        </Button>
      </CardContent>
    </Card>
  );
}
