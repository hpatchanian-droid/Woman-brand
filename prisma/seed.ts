import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

type TipSeed = {
  phase: "menstrual" | "follicular" | "ovulation" | "luteal";
  category: "skincare" | "nutrition" | "fitness" | "mindfulness";
  title: string;
  body: string;
  emoji: string;
  targetProfile?: Record<string, unknown>;
};

const TIPS: TipSeed[] = [
  // ============ MENSTRUAL (20) ============
  { phase: "menstrual", category: "skincare", title: "Soothe with hydration", body: "Skin barrier is fragile during your period. Switch to a creamy, fragrance-free cleanser and layer hyaluronic acid before moisturiser.", emoji: "💧" },
  { phase: "menstrual", category: "skincare", title: "Pause the actives", body: "Hold off on retinol and strong AHAs today. Opt for niacinamide or centella to calm redness and reduce sensitivity.", emoji: "🌿" },
  { phase: "menstrual", category: "skincare", title: "Warm compress facial", body: "A warm, damp cloth pressed gently on the face for 60 seconds boosts circulation and softens skin before serums.", emoji: "♨️" },
  { phase: "menstrual", category: "skincare", title: "Lip & cuticle TLC", body: "Cold weather and low estrogen dehydrate the body's thinnest skin. Apply balm to lips and cuticles every few hours.", emoji: "💋" },
  { phase: "menstrual", category: "skincare", title: "Sleep in silk", body: "A silk pillowcase reduces friction on inflamed skin and tames bedhead — a tiny luxury that pays off.", emoji: "🛏️" },
  { phase: "menstrual", category: "nutrition", title: "Iron-rich plate", body: "Pair lentils, spinach, or red meat with vitamin C (citrus, peppers) to replenish iron lost through bleeding.", emoji: "🥬" },
  { phase: "menstrual", category: "nutrition", title: "Warm, cooked meals", body: "Stews, soups, and roasted root vegetables are easier on the digestive system and keep you cozy.", emoji: "🍲" },
  { phase: "menstrual", category: "nutrition", title: "Magnesium for cramps", body: "Dark chocolate (70%+), pumpkin seeds, and almonds are rich in magnesium, a natural muscle relaxant.", emoji: "🍫" },
  { phase: "menstrual", category: "nutrition", title: "Ginger or chamomile tea", body: "Anti-inflammatory and soothing for cramps. Sip slowly and skip caffeine, which can worsen tension.", emoji: "🍵" },
  { phase: "menstrual", category: "nutrition", title: "Hydrate generously", body: "Bloating is often dehydration in disguise. Aim for 2L of water and add a pinch of sea salt for electrolytes.", emoji: "💦" },
  { phase: "menstrual", category: "fitness", title: "Gentle restorative yoga", body: "Child's pose, supine twist, and legs-up-the-wall ease cramps without taxing your energy stores.", emoji: "🧘🏽‍♀️" },
  { phase: "menstrual", category: "fitness", title: "Walk under the sky", body: "A 20-minute walk boosts mood-lifting endorphins and helps with bloating. Bring a podcast you love.", emoji: "🚶🏼‍♀️" },
  { phase: "menstrual", category: "fitness", title: "Pelvic tilts in bed", body: "Gentle pelvic tilts release lower-back tension. 10 slow reps before sleep is enough.", emoji: "🌙" },
  { phase: "menstrual", category: "fitness", title: "Skip the HIIT today", body: "Cortisol spikes from intense exercise can worsen PMS. Choose mobility, stretching, or a swim instead.", emoji: "🛁" },
  { phase: "menstrual", category: "fitness", title: "Foam roll the back", body: "Five minutes of slow rolling on the upper back relieves the postural tension that builds during cramps.", emoji: "💆🏻‍♀️" },
  { phase: "menstrual", category: "mindfulness", title: "Honour the rest", body: "This is your body's winter. Cancel the optional plan, light a candle, and let yourself slow down.", emoji: "🕯️" },
  { phase: "menstrual", category: "mindfulness", title: "Journal three feelings", body: "Name three emotions arising today without judgement. Awareness softens their grip.", emoji: "📓" },
  { phase: "menstrual", category: "mindfulness", title: "Breath of release", body: "Inhale 4 counts, exhale 8. Long exhales activate the parasympathetic nervous system and ease cramps.", emoji: "🌬️" },
  { phase: "menstrual", category: "mindfulness", title: "Boundaries, not apologies", body: "Saying 'not today' is a complete sentence. Protect your energy without explaining yourself.", emoji: "🛡️" },
  { phase: "menstrual", category: "mindfulness", title: "Hot-water-bottle moment", body: "Place a warm bottle on your lower belly for 10 quiet minutes. Old-fashioned, and remarkably effective.", emoji: "🧣" },

  // ============ FOLLICULAR (20) ============
  { phase: "follicular", category: "skincare", title: "Restart your retinol", body: "Estrogen is rising and skin is more resilient. A gentle reintroduction of retinol works well now.", emoji: "🌸" },
  { phase: "follicular", category: "skincare", title: "Glow from exfoliation", body: "Try a low-strength lactic or mandelic acid 2 nights this week to reveal fresh skin.", emoji: "✨" },
  { phase: "follicular", category: "skincare", title: "Vitamin C in the morning", body: "Pair with SPF for a brightening, antioxidant boost that defends against free radicals.", emoji: "🍊" },
  { phase: "follicular", category: "skincare", title: "Try the new product", body: "Skin tolerance is highest now — a great window to patch-test that serum you've been eyeing.", emoji: "🧪" },
  { phase: "follicular", category: "skincare", title: "Lash & brow oil", body: "Castor or pumpkin-seed oil on clean lashes nightly supports growth during this rebuilding phase.", emoji: "👁️" },
  { phase: "follicular", category: "nutrition", title: "Fermented foods", body: "Kimchi, kefir, and sauerkraut feed gut flora that metabolises rising estrogen.", emoji: "🥒" },
  { phase: "follicular", category: "nutrition", title: "Lean protein, plenty of greens", body: "Build energy with eggs, tofu, salmon, and a generous handful of leafy greens.", emoji: "🥗" },
  { phase: "follicular", category: "nutrition", title: "Sprouted everything", body: "Sprouted lentils, mung beans, and broccoli sprouts deliver enzymes and B-vitamins for new beginnings.", emoji: "🌱" },
  { phase: "follicular", category: "nutrition", title: "Citrus to brighten", body: "Vitamin C from oranges, kiwis, and strawberries supports collagen synthesis as estrogen climbs.", emoji: "🍓" },
  { phase: "follicular", category: "nutrition", title: "Lighter, fresher meals", body: "Lean into salads, grain bowls, and crisp vegetables — your digestion can handle them best now.", emoji: "🥑" },
  { phase: "follicular", category: "fitness", title: "Push the cardio", body: "Energy and endurance peak. Add a run, dance class, or a longer cycle.", emoji: "🏃🏽‍♀️" },
  { phase: "follicular", category: "fitness", title: "Try a new class", body: "Motor learning is sharpest now. Pilates reformer, climbing, or boxing — go for it.", emoji: "🥊" },
  { phase: "follicular", category: "fitness", title: "Strength baseline", body: "Hit a comfortable strength session — note your numbers; you may PR mid-cycle.", emoji: "🏋🏻‍♀️" },
  { phase: "follicular", category: "fitness", title: "Sunshine cardio", body: "Outdoor movement triples the dopamine bump. Even a brisk 30-minute walk counts.", emoji: "☀️" },
  { phase: "follicular", category: "fitness", title: "Mobility flow", body: "10 minutes of dynamic mobility primes joints for the heavier work to come.", emoji: "🤸🏼‍♀️" },
  { phase: "follicular", category: "mindfulness", title: "Plan & dream", body: "Creativity and risk-tolerance climb with estrogen. Write the brave list of what you want this month.", emoji: "📝" },
  { phase: "follicular", category: "mindfulness", title: "Curate your inputs", body: "What you absorb shapes you. Choose one podcast or book that matches the version of you that's emerging.", emoji: "📚" },
  { phase: "follicular", category: "mindfulness", title: "Reach out", body: "Initiate the conversation, send the voice note, schedule the coffee. Connection energy is high.", emoji: "💌" },
  { phase: "follicular", category: "mindfulness", title: "Vision board fragment", body: "Save 5 images that feel like the next chapter. No pressure to be cohesive — let your eye lead.", emoji: "🖼️" },
  { phase: "follicular", category: "mindfulness", title: "Morning pages", body: "Three pages of stream-of-consciousness writing clears mental fog and surfaces hidden ideas.", emoji: "✍🏼" },

  // ============ OVULATION (20) ============
  { phase: "ovulation", category: "skincare", title: "Glow is built-in", body: "Estrogen at peak gives skin a natural luminosity. Lean into a sheer tinted moisturiser instead of foundation.", emoji: "💗" },
  { phase: "ovulation", category: "skincare", title: "Spot-treat early", body: "A small breakout may appear post-ovulation. Dab benzoyl peroxide or BHA on emerging spots only.", emoji: "🎯" },
  { phase: "ovulation", category: "skincare", title: "Reapply SPF", body: "Estrogen-driven melanocyte activity means UV easily triggers pigmentation right now. SPF every 2 hours.", emoji: "🌞" },
  { phase: "ovulation", category: "skincare", title: "Light the inner glow", body: "A drop of liquid highlighter on cheekbones amplifies the natural radiance — very little else needed.", emoji: "✨" },
  { phase: "ovulation", category: "skincare", title: "Lip stain over balm", body: "A soft tint lasts longer than gloss when you're chatting and laughing through long, social days.", emoji: "💄" },
  { phase: "ovulation", category: "nutrition", title: "Fibre forward", body: "Cruciferous veg (broccoli, kale, cauliflower) helps the liver process the estrogen peak.", emoji: "🥦" },
  { phase: "ovulation", category: "nutrition", title: "Antioxidant berries", body: "Blueberries, raspberries, and pomegranate seeds protect the egg and support ovulation.", emoji: "🫐" },
  { phase: "ovulation", category: "nutrition", title: "Healthy fats", body: "Avocado, walnuts, and olive oil provide the cholesterol backbone of healthy hormones.", emoji: "🥑" },
  { phase: "ovulation", category: "nutrition", title: "Zinc-rich snack", body: "Pumpkin seeds, oysters, or grass-fed beef support egg quality and post-ovulation skin.", emoji: "🦪" },
  { phase: "ovulation", category: "nutrition", title: "Bitter greens", body: "Arugula, dandelion, radicchio aid liver detox of surging hormones.", emoji: "🌿" },
  { phase: "ovulation", category: "fitness", title: "PR window", body: "Strength and explosive power peak. Sprint, lift heavy, or set a personal best on a favourite move.", emoji: "💪🏼" },
  { phase: "ovulation", category: "fitness", title: "Group energy", body: "Your social drive is high — a group class or partner workout will feel doubly rewarding.", emoji: "🤝" },
  { phase: "ovulation", category: "fitness", title: "Pelvic floor minute", body: "Squeeze, hold for 5, release for 5. Ten reps daily strengthens an often-forgotten muscle group.", emoji: "🌷" },
  { phase: "ovulation", category: "fitness", title: "Dance it", body: "30 minutes of dancing in your kitchen counts as cardio, mood medicine, and joy combined.", emoji: "💃🏻" },
  { phase: "ovulation", category: "fitness", title: "Stretch the hips", body: "Pigeon, butterfly, and lizard releases the deep hip rotators where tension accumulates.", emoji: "🦋" },
  { phase: "ovulation", category: "mindfulness", title: "Speak the bold thing", body: "Confidence is biologically high. Have the conversation, ask for the raise, send the pitch.", emoji: "🎤" },
  { phase: "ovulation", category: "mindfulness", title: "Date yourself", body: "Solo date — coffee, gallery, sunset walk. Practice being your own best company.", emoji: "🌹" },
  { phase: "ovulation", category: "mindfulness", title: "Gratitude in 3", body: "Name three things you appreciate about your body today, beyond appearance.", emoji: "💖" },
  { phase: "ovulation", category: "mindfulness", title: "Send love notes", body: "Voice notes to friends. Tiny acts of connection ripple outward and lift your own mood.", emoji: "🪞" },
  { phase: "ovulation", category: "mindfulness", title: "Photo of joy", body: "Snap a photo of one beautiful thing you noticed today. A small ritual of presence.", emoji: "📸" },

  // ============ LUTEAL (20) ============
  { phase: "luteal", category: "skincare", title: "Simplify the routine", body: "Cleanse, niacinamide, moisturiser, SPF. Skin gets reactive — fewer steps, fewer flare-ups.", emoji: "🧴" },
  { phase: "luteal", category: "skincare", title: "Salicylic for breakouts", body: "Progesterone-driven sebum responds well to a 2% BHA leave-on a few nights a week.", emoji: "🔬" },
  { phase: "luteal", category: "skincare", title: "Cool gua sha", body: "Refrigerate your gua sha tool. 5 minutes of cool drainage de-puffs and calms PMS-prone skin.", emoji: "❄️" },
  { phase: "luteal", category: "skincare", title: "Clay mask once", body: "A single mid-luteal clay mask absorbs excess oil before it becomes a breakout.", emoji: "🌫️" },
  { phase: "luteal", category: "skincare", title: "Lymphatic facial massage", body: "Gentle upward strokes from collarbone to jaw before bed reduce overnight puffiness.", emoji: "🤲🏼" },
  { phase: "luteal", category: "nutrition", title: "Complex carbs", body: "Sweet potato, oats, brown rice steady serotonin and curb sugar cravings.", emoji: "🍠" },
  { phase: "luteal", category: "nutrition", title: "B6 mood-savers", body: "Bananas, chickpeas, salmon. Vitamin B6 reduces PMS irritability.", emoji: "🍌" },
  { phase: "luteal", category: "nutrition", title: "Calcium daily", body: "Yogurt, sesame seeds, sardines. Calcium intake reduces PMS symptoms by up to 50% in studies.", emoji: "🥛" },
  { phase: "luteal", category: "nutrition", title: "Mindful sweets", body: "Dark chocolate over milk, dates over candy. The cravings are real — just trade up.", emoji: "🍫" },
  { phase: "luteal", category: "nutrition", title: "Salt-aware", body: "Bloating amplifies in luteal. Keep packaged foods under 1500mg sodium today.", emoji: "🧂" },
  { phase: "luteal", category: "fitness", title: "Strength, not stress", body: "Moderate-weight strength is golden. Skip max efforts; add a 5-minute walk after.", emoji: "🏋️‍♀️" },
  { phase: "luteal", category: "fitness", title: "Pilates focus", body: "Slow, controlled, core-centred work fits the inward energy of late luteal.", emoji: "🧘🏻‍♀️" },
  { phase: "luteal", category: "fitness", title: "Wind down with yin", body: "Long-held yin yoga poses unwind connective tissue and prepare for menstruation.", emoji: "🌒" },
  { phase: "luteal", category: "fitness", title: "Tai chi or qi gong", body: "Slow, flowing, and grounding. 10 minutes daily reduces premenstrual anxiety.", emoji: "🌊" },
  { phase: "luteal", category: "fitness", title: "Walk and decompress", body: "A 30-minute walk after dinner aids digestion and lowers PMS-fuelled mood swings.", emoji: "🌆" },
  { phase: "luteal", category: "mindfulness", title: "Edit the calendar", body: "Cancel one optional commitment in the next 3 days. Future-you will thank you.", emoji: "🗓️" },
  { phase: "luteal", category: "mindfulness", title: "Tidy one drawer", body: "Visible disorder amplifies inner unease. 10 minutes of physical clearing settles the mind.", emoji: "🧺" },
  { phase: "luteal", category: "mindfulness", title: "Write the worry list", body: "Empty every nagging thought onto paper before bed. The page holds it so you don't have to.", emoji: "🪶" },
  { phase: "luteal", category: "mindfulness", title: "Soft scrolling", body: "Mute one account that drains you. The right kind of scrolling can soothe — the wrong kind harms.", emoji: "📵" },
  { phase: "luteal", category: "mindfulness", title: "Cocoa & candle", body: "A simple cocoa, a candle, no screens for 20 minutes. Tiny rituals carry you through PMS.", emoji: "🕯️" },
];

const INGREDIENTS_NOTE = "(Ingredient data lives in /data/ingredients.json, not the database.)";

async function main() {
  // Demo user
  const passwordHash = await bcrypt.hash("password123", 10);
  const fifteenDaysAgo = new Date();
  fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);
  fifteenDaysAgo.setHours(0, 0, 0, 0);

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@lunara.app" },
    update: {
      lastPeriodStart: fifteenDaysAgo,
      cycleLength: 28,
      periodDuration: 5,
    },
    create: {
      email: "demo@lunara.app",
      name: "Luna",
      passwordHash,
      lastPeriodStart: fifteenDaysAgo,
      cycleLength: 28,
      periodDuration: 5,
      onboardingCompleted: true,
      profile: {
        create: {
          skinType: "combination",
          skinConcerns: JSON.stringify(["hormonal-acne", "dullness"]),
          diet: "balanced",
          exerciseLevel: "moderate",
          stressLevel: "medium",
          goals: JSON.stringify(["clearer-skin", "steady-energy", "better-sleep"]),
        },
      },
    },
  });

  // Tips: clear and reseed (idempotent)
  await prisma.phaseTip.deleteMany();
  await prisma.phaseTip.createMany({
    data: TIPS.map((t) => ({
      phase: t.phase,
      category: t.category,
      title: t.title,
      body: t.body,
      emoji: t.emoji,
      targetProfile: JSON.stringify(t.targetProfile ?? {}),
    })),
  });

  console.log(`Seeded user ${demoUser.email} and ${TIPS.length} tips. ${INGREDIENTS_NOTE}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
