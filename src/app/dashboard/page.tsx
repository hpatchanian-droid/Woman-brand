import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPhaseInfo } from "@/lib/phase-utils";
import { pickDailyTips } from "@/lib/tips";
import { safeJsonParse, startOfDay } from "@/lib/utils";
import { AppShell } from "@/components/nav/app-shell";
import { PhaseCard } from "@/components/dashboard/phase-card";
import { CycleCalendar } from "@/components/dashboard/cycle-calendar";
import { TipsGrid } from "@/components/dashboard/tips-grid";
import { Checklist, type ChecklistItem } from "@/components/dashboard/checklist";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true },
  });
  if (!user) redirect("/login");
  if (!user.onboardingCompleted) redirect("/onboarding");

  const info = getPhaseInfo(user.lastPeriodStart, user.cycleLength, user.periodDuration);

  const allTips = await prisma.phaseTip.findMany();
  const tips = pickDailyTips(allTips, info.phase, {
    skinType: user.profile?.skinType,
    skinConcerns: user.profile ? safeJsonParse<string[]>(user.profile.skinConcerns, []) : [],
    goals: user.profile ? safeJsonParse<string[]>(user.profile.goals, []) : [],
  });

  const today = startOfDay(new Date());
  const checklistRow = await prisma.dailyChecklist.findUnique({
    where: { userId_date: { userId: user.id, date: today } },
  });
  const checklistItems = checklistRow
    ? safeJsonParse<ChecklistItem[]>(checklistRow.items, [])
    : [];

  return (
    <AppShell userName={user.name}>
      <div className="container max-w-5xl py-6 md:py-10 space-y-6">
        <header>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="font-display text-3xl text-lunara-ink">
            Hi {user.name?.split(" ")[0] ?? "love"} 🌸
          </h1>
        </header>

        <PhaseCard
          info={info}
          lastPeriodStart={user.lastPeriodStart}
          cycleLength={user.cycleLength}
          periodDuration={user.periodDuration}
        />

        <div className="grid gap-6 md:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <section>
              <h2 className="font-display text-xl text-lunara-ink mb-3">Today's tips</h2>
              <TipsGrid tips={tips} />
            </section>
          </div>

          <div className="space-y-6">
            <CycleCalendar info={info} lastPeriodStart={user.lastPeriodStart} />
            <Checklist initialItems={checklistItems} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
