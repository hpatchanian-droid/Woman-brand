import type { DailyLog } from "@prisma/client";
import { safeJsonParse } from "./utils";

export interface PMSForecast {
  shouldShow: boolean;
  daysUntilPeriod: number;
  predictedSymptoms: string[];
  comfortPlan: string[];
}

const PMS_SYMPTOM_KEYS = [
  "cramps",
  "bloating",
  "fatigue",
  "headache",
  "mood-swings",
  "tender-breasts",
  "acne",
];

export function predictPMS(
  daysUntilPeriod: number,
  recentLogs: DailyLog[]
): PMSForecast {
  // Window: 1-7 days before next period
  if (daysUntilPeriod < 1 || daysUntilPeriod > 7) {
    return {
      shouldShow: false,
      daysUntilPeriod,
      predictedSymptoms: [],
      comfortPlan: [],
    };
  }

  const counts = new Map<string, number>();
  for (const log of recentLogs) {
    const symptoms = safeJsonParse<string[]>(log.symptoms, []);
    for (const s of symptoms) counts.set(s, (counts.get(s) ?? 0) + 1);
  }

  const predicted = PMS_SYMPTOM_KEYS.filter((s) => (counts.get(s) ?? 0) >= 2).slice(0, 4);
  if (predicted.length === 0) {
    return {
      shouldShow: false,
      daysUntilPeriod,
      predictedSymptoms: [],
      comfortPlan: [],
    };
  }

  const plan: string[] = [];
  if (predicted.includes("cramps")) plan.push("Heat pad on lower belly + magnesium-rich snack tonight.");
  if (predicted.includes("bloating")) plan.push("Hydrate generously; cut packaged salt and fizzy drinks.");
  if (predicted.includes("fatigue")) plan.push("Move bedtime 30 min earlier and skip the second coffee.");
  if (predicted.includes("headache")) plan.push("Add a B-complex with breakfast; check screen time.");
  if (predicted.includes("mood-swings")) plan.push("Schedule one solo gentle hour before any high-stakes call.");
  if (predicted.includes("tender-breasts")) plan.push("Switch to a soft, wireless bra for the next few days.");
  if (predicted.includes("acne")) plan.push("Spot-treat with BHA tonight; skip new actives until your period.");

  if (plan.length === 0) plan.push("Take it gentle: warm meals, early nights, fewer commitments.");

  return {
    shouldShow: true,
    daysUntilPeriod,
    predictedSymptoms: predicted,
    comfortPlan: plan,
  };
}
