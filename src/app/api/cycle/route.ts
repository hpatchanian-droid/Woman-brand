import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/utils";

const schema = z.object({
  lastPeriodStart: z.string().min(1),
  cycleLength: z.coerce.number().int().min(21).max(40),
  periodDuration: z.coerce.number().int().min(2).max(10),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const date = new Date(parsed.data.lastPeriodStart);
  if (Number.isNaN(date.getTime())) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      lastPeriodStart: startOfDay(date),
      cycleLength: parsed.data.cycleLength,
      periodDuration: parsed.data.periodDuration,
    },
  });

  return NextResponse.json({ ok: true });
}
