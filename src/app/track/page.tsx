import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/nav/app-shell";
import { MoodTracker, type DailyLogDTO } from "@/components/track/mood-tracker";
import { PMSBanner } from "@/components/track/pms-banner";
import { getPhaseInfo } from "@/lib/phase-utils";
import { predictPMS } from "@/lib/pms-predictor";
import { startOfDay } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TrackPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) redirect("/login");

  const today = startOfDay(new Date());
  const todayLog = await prisma.dailyLog.findUnique({
    where: { userId_date: { userId: user.id, date: today } },
  });

  const since = new Date();
  since.setDate(since.getDate() - 60);
  const recent = await prisma.dailyLog.findMany({
    where: { userId: user.id, date: { gte: since } },
    orderBy: { date: "desc" },
  });

  const info = getPhaseInfo(user.lastPeriodStart, user.cycleLength, user.periodDuration);
  const forecast = predictPMS(info.daysUntilNextPeriod, recent);

  const initial: DailyLogDTO | null = todayLog
    ? {
        date: todayLog.date.toISOString(),
        mood: todayLog.mood,
        symptoms: todayLog.symptoms,
        cravings: todayLog.cravings,
        notes: todayLog.notes,
      }
    : null;

  return (
    <AppShell userName={user.name}>
      <div className="container max-w-2xl py-6 md:py-10 space-y-6">
        <header>
          <h1 className="font-display text-3xl text-lunara-ink">Mood &amp; symptoms</h1>
          <p className="text-sm text-muted-foreground">A 30-second daily check-in builds a year of insight.</p>
        </header>
        <PMSBanner forecast={forecast} />
        <MoodTracker initial={initial} />
      </div>
    </AppShell>
  );
}
