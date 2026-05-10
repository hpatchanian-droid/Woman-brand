import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  skinType: z.enum(["dry", "oily", "combination", "normal", "sensitive"]).optional(),
  skinConcerns: z.array(z.string()).optional(),
  diet: z.enum(["balanced", "plant-based", "low-carb", "mediterranean", "other"]).optional(),
  exerciseLevel: z.enum(["sedentary", "light", "moderate", "active"]).optional(),
  stressLevel: z.enum(["low", "medium", "high"]).optional(),
  goals: z.array(z.string()).optional(),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const data = parsed.data;

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      onboardingCompleted: true,
      profile: {
        upsert: {
          create: {
            skinType: data.skinType ?? null,
            skinConcerns: JSON.stringify(data.skinConcerns ?? []),
            diet: data.diet ?? null,
            exerciseLevel: data.exerciseLevel ?? null,
            stressLevel: data.stressLevel ?? null,
            goals: JSON.stringify(data.goals ?? []),
          },
          update: {
            skinType: data.skinType ?? null,
            skinConcerns: JSON.stringify(data.skinConcerns ?? []),
            diet: data.diet ?? null,
            exerciseLevel: data.exerciseLevel ?? null,
            stressLevel: data.stressLevel ?? null,
            goals: JSON.stringify(data.goals ?? []),
          },
        },
      },
    },
  });

  return NextResponse.json({ ok: true });
}
