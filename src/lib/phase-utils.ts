import { daysBetween, startOfDay } from "./utils";

export type CyclePhase = "menstrual" | "follicular" | "ovulation" | "luteal";

export interface PhaseInfo {
  phase: CyclePhase;
  dayInCycle: number;
  cycleLength: number;
  periodDuration: number;
  daysUntilNextPeriod: number;
  predictedPeriodStart: Date;
  fertileWindowStart: Date;
  fertileWindowEnd: Date;
  ovulationDay: Date;
  description: string;
  emoji: string;
  colour: string;
}

const PHASE_META: Record<
  CyclePhase,
  { description: string; emoji: string; colour: string }
> = {
  menstrual: {
    emoji: "🌑",
    colour: "#9d4e6c",
    description:
      "Inner winter. Energy is low and intuition is high — rest, restore, and turn inward.",
  },
  follicular: {
    emoji: "🌱",
    colour: "#a7c4a0",
    description:
      "Inner spring. Estrogen rises with curiosity and creativity — start things, try things.",
  },
  ovulation: {
    emoji: "🌸",
    colour: "#f9a8d4",
    description:
      "Inner summer. Confidence and connection peak — speak up, gather, ask for what you want.",
  },
  luteal: {
    emoji: "🍂",
    colour: "#e9c46a",
    description:
      "Inner autumn. Energy turns inward — finish, organise, and tend to yourself.",
  },
};

export function getPhaseInfo(
  lastPeriodStart: Date | null,
  cycleLength: number,
  periodDuration: number,
  today: Date = new Date()
): PhaseInfo {
  // Defensive defaults
  const safeCycleLength = Math.min(Math.max(cycleLength || 28, 21), 40);
  const safePeriodDuration = Math.min(Math.max(periodDuration || 5, 2), 10);
  const reference = lastPeriodStart ? startOfDay(lastPeriodStart) : startOfDay(today);
  const todayStart = startOfDay(today);

  let elapsed = daysBetween(reference, todayStart);
  // Wrap into the most recent cycle
  while (elapsed >= safeCycleLength) elapsed -= safeCycleLength;
  while (elapsed < 0) elapsed += safeCycleLength;
  const dayInCycle = elapsed + 1;

  const ovulationDayIndex = safeCycleLength - 14; // standard luteal phase
  const fertileStart = ovulationDayIndex - 4;
  const fertileEnd = ovulationDayIndex + 1;

  let phase: CyclePhase;
  if (elapsed < safePeriodDuration) phase = "menstrual";
  else if (elapsed < ovulationDayIndex - 2) phase = "follicular";
  else if (elapsed <= ovulationDayIndex + 1) phase = "ovulation";
  else phase = "luteal";

  const daysUntilNextPeriod = safeCycleLength - elapsed;

  const predictedPeriodStart = new Date(reference);
  predictedPeriodStart.setDate(reference.getDate() + safeCycleLength);
  // Ensure the prediction is in the future relative to today
  while (predictedPeriodStart < todayStart) {
    predictedPeriodStart.setDate(predictedPeriodStart.getDate() + safeCycleLength);
  }

  const ovulationDay = new Date(predictedPeriodStart);
  ovulationDay.setDate(ovulationDay.getDate() - 14);

  const fertileWindowStart = new Date(reference);
  fertileWindowStart.setDate(reference.getDate() + fertileStart);
  const fertileWindowEnd = new Date(reference);
  fertileWindowEnd.setDate(reference.getDate() + fertileEnd);

  const meta = PHASE_META[phase];
  return {
    phase,
    dayInCycle,
    cycleLength: safeCycleLength,
    periodDuration: safePeriodDuration,
    daysUntilNextPeriod,
    predictedPeriodStart,
    fertileWindowStart,
    fertileWindowEnd,
    ovulationDay,
    description: meta.description,
    emoji: meta.emoji,
    colour: meta.colour,
  };
}

export function phaseLabel(phase: CyclePhase): string {
  return phase.charAt(0).toUpperCase() + phase.slice(1);
}
