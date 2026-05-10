import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/utils";

const itemSchema = z.object({
  id: z.string(),
  label: z.string().max(120),
  done: z.boolean(),
  custom: z.boolean(),
});

const schema = z.object({
  items: z.array(itemSchema).max(30),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const today = startOfDay(new Date());

  await prisma.dailyChecklist.upsert({
    where: { userId_date: { userId: session.user.id, date: today } },
    create: {
      userId: session.user.id,
      date: today,
      items: JSON.stringify(parsed.data.items),
    },
    update: {
      items: JSON.stringify(parsed.data.items),
    },
  });

  return NextResponse.json({ ok: true });
}
