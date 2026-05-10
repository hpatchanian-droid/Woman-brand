"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { CalendarDays } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { phaseLabel, type PhaseInfo } from "@/lib/phase-utils";
import { toast } from "sonner";

interface Props {
  info: PhaseInfo;
  lastPeriodStart: Date | null;
  cycleLength: number;
  periodDuration: number;
}

export function PhaseCard({ info, lastPeriodStart, cycleLength, periodDuration }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(
    lastPeriodStart ? format(lastPeriodStart, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd")
  );
  const [length, setLength] = useState(cycleLength);
  const [duration, setDuration] = useState(periodDuration);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/cycle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lastPeriodStart: date,
        cycleLength: length,
        periodDuration: duration,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error("Couldn't save cycle");
      return;
    }
    toast.success("Cycle updated");
    setOpen(false);
    router.refresh();
  };

  return (
    <Card className="relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{ background: `radial-gradient(circle at 30% 30%, ${info.colour}55, transparent 70%)` }}
        aria-hidden
      />
      <CardContent className="p-6 relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Today</p>
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-display text-3xl text-lunara-ink mt-1"
            >
              {info.emoji} {phaseLabel(info.phase)} phase
            </motion.h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-md">{info.description}</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <CalendarDays className="h-4 w-4" /> Update
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Update your cycle</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="lp">First day of last period</Label>
                  <Input id="lp" type="date" value={date} onChange={(e) => setDate(e.target.value)} max={format(new Date(), "yyyy-MM-dd")} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="cl">Cycle length (days)</Label>
                    <Input
                      id="cl"
                      type="number"
                      min={21}
                      max={40}
                      value={length}
                      onChange={(e) => setLength(parseInt(e.target.value || "28", 10))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="pd">Period length (days)</Label>
                    <Input
                      id="pd"
                      type="number"
                      min={2}
                      max={10}
                      value={duration}
                      onChange={(e) => setDuration(parseInt(e.target.value || "5", 10))}
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost">Cancel</Button>
                </DialogClose>
                <Button variant="primary" onClick={save} disabled={saving}>
                  {saving ? "Saving…" : "Save"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-6">
          <Stat label="Day" value={`${info.dayInCycle}/${info.cycleLength}`} />
          <Stat label="Next period" value={`in ${info.daysUntilNextPeriod}d`} />
          <Stat label="Predicted" value={format(info.predictedPeriodStart, "MMM d")} />
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/70 p-3 text-center">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="font-display text-xl text-lunara-ink">{value}</p>
    </div>
  );
}
