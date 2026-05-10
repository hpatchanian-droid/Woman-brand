"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Send } from "lucide-react";
import { useCircle } from "./circle-context";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

const SUGGESTIONS = [
  "You're not alone today.",
  "Cramps don't define your day.",
  "I rested instead of explaining.",
  "Sending strength to anyone feeling tender.",
  "It's a soft day. That's enough.",
];

export function Petals() {
  const { petals, addPetal } = useCircle();
  const [text, setText] = useState("");

  const send = () => {
    if (!text.trim()) return;
    addPetal(text);
    setText("");
  };

  return (
    <div className="relative">
      <Card>
        <CardContent className="p-5 space-y-3">
          <p className="text-sm text-muted-foreground">
            Anonymous, ephemeral, and only in this browser. Petals fade after 30 seconds.
          </p>
          <Textarea
            value={text}
            maxLength={200}
            placeholder="Share a kindness, a tiny win, or a hard truth…"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send();
            }}
          />
          <div className="flex justify-between items-center gap-2">
            <span className="text-xs text-muted-foreground">{200 - text.length} left</span>
            <Button variant="primary" onClick={send} disabled={!text.trim()}>
              <Send className="h-4 w-4" /> Release
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addPetal(s)}
                className="rounded-full border border-lunara-rose/40 bg-white/70 px-3 py-1 text-xs hover:bg-lunara-blush"
              >
                {s}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="relative h-[420px] mt-6 rounded-3xl overflow-hidden border border-lunara-rose/30 bg-gradient-to-b from-white/60 to-lunara-blush/40">
        <AnimatePresence>
          {petals.map((p) => (
            <motion.div
              key={p.id}
              initial={{ y: 420, opacity: 0, rotate: 0 }}
              animate={{
                y: -40,
                opacity: [0, 1, 1, 0],
                rotate: [0, 12, -12, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 28, delay: p.delay, ease: "linear" }}
              style={{ left: `${p.x}%` }}
              className="absolute max-w-[220px] -translate-x-1/2"
            >
              <div
                className="rounded-3xl px-4 py-2 shadow-md text-sm text-lunara-ink"
                style={{ background: `hsl(${p.hue} 80% 92% / 0.95)` }}
              >
                <Heart className="inline h-3 w-3 mr-1 text-lunara-plum" aria-hidden />
                {p.text}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {petals.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm text-center px-6">
            <span>The Circle is quiet. Send a petal to begin.</span>
          </div>
        )}
      </div>
    </div>
  );
}
