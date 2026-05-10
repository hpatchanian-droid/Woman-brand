import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/utils";

const schema = z.object({
  date: z.string().min(1),
  photoUrl: z.string().nullable().optional(),
  notes: z.string().max(2000).default(""),
  tags: z.array(z.string()).default([]),
});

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

  const photoUrl = parsed.data.photoUrl ?? null;
  if (photoUrl && photoUrl.length > 8_000_000) {
    return NextResponse.json({ error: "Image too large" }, { status: 413 });
  }

  const entry = await prisma.skinEntry.create({
    data: {
      userId: session.user.id,
      date: startOfDay(date),
      photoUrl,
      notes: parsed.data.notes,
      tags: JSON.stringify(parsed.data.tags),
    },
  });

  return NextResponse.json({ id: entry.id });
}
