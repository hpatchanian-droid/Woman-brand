import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/nav/app-shell";
import { SkinDiary, type SkinEntryDTO } from "@/components/diary/skin-diary";

export const dynamic = "force-dynamic";

export default async function DiaryPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const entries = await prisma.skinEntry.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
    take: 60,
  });

  const dto: SkinEntryDTO[] = entries.map((e) => ({
    id: e.id,
    date: e.date.toISOString(),
    photoUrl: e.photoUrl,
    notes: e.notes,
    tags: e.tags,
  }));

  return (
    <AppShell userName={session.user.name}>
      <div className="container max-w-5xl py-6 md:py-10">
        <header className="mb-6">
          <h1 className="font-display text-3xl text-lunara-ink">Skin diary</h1>
          <p className="text-sm text-muted-foreground">A photo a week reveals a season's worth of patterns.</p>
        </header>
        <SkinDiary entries={dto} />
      </div>
    </AppShell>
  );
}
