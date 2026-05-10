"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export interface Petal {
  id: string;
  text: string;
  createdAt: number;
  x: number; // 0-100 (%)
  delay: number; // 0-3s
  hue: number; // 0-360
}

interface CircleContextValue {
  petals: Petal[];
  addPetal: (text: string) => void;
}

const CircleContext = createContext<CircleContextValue | null>(null);

const TTL_MS = 30_000;

export function CircleProvider({ children }: { children: React.ReactNode }) {
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    if (petals.length === 0) return;
    const interval = setInterval(() => {
      const now = Date.now();
      setPetals((prev) => prev.filter((p) => now - p.createdAt < TTL_MS));
    }, 1000);
    return () => clearInterval(interval);
  }, [petals.length]);

  const addPetal = useCallback((text: string) => {
    const trimmed = text.trim().slice(0, 200);
    if (!trimmed) return;
    setPetals((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        text: trimmed,
        createdAt: Date.now(),
        x: Math.random() * 80 + 10,
        delay: Math.random() * 2,
        hue: 320 + Math.random() * 40,
      },
    ]);
  }, []);

  const value = useMemo(() => ({ petals, addPetal }), [petals, addPetal]);
  return <CircleContext.Provider value={value}>{children}</CircleContext.Provider>;
}

export function useCircle() {
  const ctx = useContext(CircleContext);
  if (!ctx) throw new Error("useCircle must be used inside CircleProvider");
  return ctx;
}
