import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AppShell } from "@/components/nav/app-shell";
import { Petals } from "@/components/circle/petals";

export default async function CirclePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  return (
    <AppShell userName={session.user.name}>
      <div className="container max-w-2xl py-6 md:py-10">
        <header className="mb-6">
          <h1 className="font-display text-3xl text-lunara-ink">Circle</h1>
          <p className="text-sm text-muted-foreground">A soft place to leave a thought, anonymously.</p>
        </header>
        <Petals />
      </div>
    </AppShell>
  );
}
