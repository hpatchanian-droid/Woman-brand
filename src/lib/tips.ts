import type { PhaseTip } from "@prisma/client";
import type { CyclePhase } from "./phase-utils";

export type TipCategory = "skincare" | "nutrition" | "fitness" | "mindfulness";

export const TIP_CATEGORIES: TipCategory[] = [
  "skincare",
  "nutrition",
  "fitness",
  "mindfulness",
];

export interface UserTipContext {
  skinType?: string | null;
  goals?: string[];
  skinConcerns?: string[];
}

// Deterministic shuffle from a numeric seed (Mulberry32)
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const rng = mulberry32(seed);
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j] as T;
    copy[j] = tmp as T;
  }
  return copy;
}

function dayOfYearSeed(date: Date, salt: number): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const day = Math.floor(diff / 86_400_000);
  return day * 1000 + salt + date.getFullYear() * 7;
}

function tipMatchesProfile(tip: PhaseTip, ctx: UserTipContext): boolean {
  if (!tip.targetProfile || tip.targetProfile === "{}") return true;
  try {
    const target = JSON.parse(tip.targetProfile) as Record<string, unknown>;
    if (Array.isArray(target.skinType) && ctx.skinType) {
      if (!(target.skinType as string[]).includes(ctx.skinType)) return false;
    }
    if (Array.isArray(target.goals) && ctx.goals && ctx.goals.length) {
      const overlap = (target.goals as string[]).some((g) => ctx.goals!.includes(g));
      if (!overlap) return false;
    }
    if (Array.isArray(target.skinConcerns) && ctx.skinConcerns && ctx.skinConcerns.length) {
      const overlap = (target.skinConcerns as string[]).some((c) =>
        ctx.skinConcerns!.includes(c)
      );
      if (!overlap) return false;
    }
    return true;
  } catch {
    return true;
  }
}

export function pickDailyTips(
  allTips: PhaseTip[],
  phase: CyclePhase,
  ctx: UserTipContext,
  date: Date = new Date()
): Record<TipCategory, PhaseTip | null> {
  const result: Record<TipCategory, PhaseTip | null> = {
    skincare: null,
    nutrition: null,
    fitness: null,
    mindfulness: null,
  };

  TIP_CATEGORIES.forEach((category, idx) => {
    const candidates = allTips.filter(
      (t) => t.phase === phase && t.category === category && tipMatchesProfile(t, ctx)
    );
    const pool = candidates.length
      ? candidates
      : allTips.filter((t) => t.phase === phase && t.category === category);
    if (pool.length === 0) {
      result[category] = null;
      return;
    }
    const shuffled = shuffle(pool, dayOfYearSeed(date, idx));
    result[category] = shuffled[0] ?? null;
  });

  return result;
}
