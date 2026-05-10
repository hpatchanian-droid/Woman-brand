"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";

const schema = z.object({
  skinType: z.enum(["dry", "oily", "combination", "normal", "sensitive"]).optional(),
  skinConcerns: z.array(z.string()).default([]),
  diet: z.enum(["balanced", "plant-based", "low-carb", "mediterranean", "other"]).optional(),
  exerciseLevel: z.enum(["sedentary", "light", "moderate", "active"]).optional(),
  stressLevel: z.enum(["low", "medium", "high"]).optional(),
  goals: z.array(z.string()).default([]),
});
type FormValues = z.infer<typeof schema>;

const SKIN_CONCERNS = [
  { value: "hormonal-acne", label: "Hormonal acne" },
  { value: "dryness", label: "Dryness" },
  { value: "redness", label: "Redness" },
  { value: "dullness", label: "Dullness" },
  { value: "fine-lines", label: "Fine lines" },
  { value: "pigmentation", label: "Pigmentation" },
];

const GOALS = [
  { value: "clearer-skin", label: "Clearer skin" },
  { value: "steady-energy", label: "Steady energy" },
  { value: "better-sleep", label: "Better sleep" },
  { value: "less-pms", label: "Less PMS" },
  { value: "regular-cycle", label: "Regular cycle" },
  { value: "calmer-mood", label: "Calmer mood" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const { handleSubmit, watch, setValue, register } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { skinConcerns: [], goals: [] },
  });
  const values = watch();

  const toggleArray = (key: "skinConcerns" | "goals", value: string) => {
    const current = values[key] ?? [];
    setValue(key, current.includes(value) ? current.filter((v) => v !== value) : [...current, value]);
  };

  const onSubmit = async (data: FormValues) => {
    const res = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      toast.error("Couldn't save your answers");
      return;
    }
    toast.success("All set ✨");
    router.replace("/dashboard");
    router.refresh();
  };

  const skip = async () => {
    await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    router.replace("/dashboard");
    router.refresh();
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <div className="text-center mb-6">
          <h1 className="font-display text-3xl text-lunara-ink">Tell us about you</h1>
          <p className="text-muted-foreground text-sm">Skippable. Personalises your daily tips.</p>
        </div>
        <Progress value={((step + 1) / 3) * 100} className="mb-4" />
        <Card className="shadow-xl">
          <form onSubmit={handleSubmit(onSubmit)}>
            <AnimatePresence mode="wait">
              {step === 0 && (
                <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <CardHeader>
                    <CardTitle>Skin</CardTitle>
                    <CardDescription>What's your skin like, and what's bothering you?</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <Label className="mb-2 block">Skin type</Label>
                      <RadioGroup
                        value={values.skinType ?? ""}
                        onValueChange={(v) => setValue("skinType", v as FormValues["skinType"])}
                        className="grid grid-cols-2 gap-2"
                      >
                        {(["dry", "oily", "combination", "normal", "sensitive"] as const).map((s) => (
                          <label key={s} className="flex items-center gap-2 rounded-2xl border border-lunara-rose/30 px-4 py-3 cursor-pointer hover:bg-lunara-blush/40">
                            <RadioGroupItem value={s} />
                            <span className="capitalize">{s}</span>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>
                    <div>
                      <Label className="mb-2 block">Concerns (pick any)</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {SKIN_CONCERNS.map((c) => (
                          <label key={c.value} className="flex items-center gap-2 rounded-2xl border border-lunara-rose/30 px-4 py-3 cursor-pointer hover:bg-lunara-blush/40">
                            <Checkbox
                              checked={values.skinConcerns?.includes(c.value)}
                              onCheckedChange={() => toggleArray("skinConcerns", c.value)}
                            />
                            <span>{c.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </motion.div>
              )}
              {step === 1 && (
                <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <CardHeader>
                    <CardTitle>Lifestyle</CardTitle>
                    <CardDescription>Diet & movement help us tune your nutrition tips.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <Label className="mb-2 block">Diet</Label>
                      <RadioGroup
                        value={values.diet ?? ""}
                        onValueChange={(v) => setValue("diet", v as FormValues["diet"])}
                        className="grid grid-cols-2 gap-2"
                      >
                        {(["balanced", "plant-based", "low-carb", "mediterranean", "other"] as const).map((s) => (
                          <label key={s} className="flex items-center gap-2 rounded-2xl border border-lunara-rose/30 px-4 py-3 cursor-pointer hover:bg-lunara-blush/40">
                            <RadioGroupItem value={s} />
                            <span className="capitalize">{s.replace("-", " ")}</span>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>
                    <div>
                      <Label className="mb-2 block">Activity</Label>
                      <RadioGroup
                        value={values.exerciseLevel ?? ""}
                        onValueChange={(v) => setValue("exerciseLevel", v as FormValues["exerciseLevel"])}
                        className="grid grid-cols-2 gap-2"
                      >
                        {(["sedentary", "light", "moderate", "active"] as const).map((s) => (
                          <label key={s} className="flex items-center gap-2 rounded-2xl border border-lunara-rose/30 px-4 py-3 cursor-pointer hover:bg-lunara-blush/40">
                            <RadioGroupItem value={s} />
                            <span className="capitalize">{s}</span>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>
                  </CardContent>
                </motion.div>
              )}
              {step === 2 && (
                <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <CardHeader>
                    <CardTitle>Stress & goals</CardTitle>
                    <CardDescription>What would you love to feel more of?</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <Label className="mb-2 block">Current stress</Label>
                      <RadioGroup
                        value={values.stressLevel ?? ""}
                        onValueChange={(v) => setValue("stressLevel", v as FormValues["stressLevel"])}
                        className="grid grid-cols-3 gap-2"
                      >
                        {(["low", "medium", "high"] as const).map((s) => (
                          <label key={s} className="flex items-center gap-2 rounded-2xl border border-lunara-rose/30 px-4 py-3 cursor-pointer hover:bg-lunara-blush/40">
                            <RadioGroupItem value={s} />
                            <span className="capitalize">{s}</span>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>
                    <div>
                      <Label className="mb-2 block">Goals (pick any)</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {GOALS.map((g) => (
                          <label key={g.value} className="flex items-center gap-2 rounded-2xl border border-lunara-rose/30 px-4 py-3 cursor-pointer hover:bg-lunara-blush/40">
                            <Checkbox
                              checked={values.goals?.includes(g.value)}
                              onCheckedChange={() => toggleArray("goals", g.value)}
                            />
                            <span>{g.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <input type="hidden" {...register("skinConcerns")} />
                    <input type="hidden" {...register("goals")} />
                  </CardContent>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="flex items-center justify-between p-6 pt-0">
              <Button type="button" variant="ghost" onClick={skip}>Skip</Button>
              <div className="flex gap-2">
                {step > 0 && (
                  <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>
                    Back
                  </Button>
                )}
                {step < 2 ? (
                  <Button type="button" variant="primary" onClick={() => setStep(step + 1)}>
                    Next
                  </Button>
                ) : (
                  <Button type="submit" variant="primary">Finish</Button>
                )}
              </div>
            </div>
          </form>
        </Card>
      </motion.div>
    </main>
  );
}
