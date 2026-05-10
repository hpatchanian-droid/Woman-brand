import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/utils";

const schema = z.object({
  date: z.string().min(1),
  mood: z.coerce.number().int().min(1).max(5),
  symptoms: z.array(z.string()).default([]),
  cravings: z.string().max(200).default(""),
  notes: z.string().max(1000).default(""),
});

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const url = new URL(req.url);
  const dateParam = url.searchParams.get("date");
  if (!dateParam) return NextResponse.json({ log: null });
  const date = new Date(dateParam);
  if (Number.isNaN(date.getTime())) return NextResponse.json({ log: null });

  const log = await prisma.dailyLog.findUnique({
    where: { userId_date: { userId: session.user.id, date: startOfDay(date) } },
  });
  return NextResponse.json({
    log: log
      ? {
          date: log.date.toISOString(),
          mood: log.mood,
          symptoms: log.symptoms,
          cravings: log.cravings,
          notes: log.notes,
        }
      : null,
  });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const date = new Date(parsed.data.date);
  if (Number.isNaN(date.getTime())) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }
  const day = startOfDay(date);

  await prisma.dailyLog.upsert({
    where: { userId_date: { userId: session.user.id, date: day } },
    create: {
      userId: session.user.id,
      date: day,
      mood: parsed.data.mood,
      symptoms: JSON.stringify(parsed.data.symptoms),
      cravings: parsed.data.cravings,
      notes: parsed.data.notes,
    },
    update: {
      mood: parsed.data.mood,
      symptoms: JSON.stringify(parsed.data.symptoms),
      cravings: parsed.data.cravings,
      notes: parsed.data.notes,
    },
  });

  return NextResponse.json({ ok: true });
}
