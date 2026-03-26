# PROMPT: Build "GainTrack" — A Personalized Life & Muscle-Building Tracker

> **Use this prompt with Claude Code, Cursor, Bolt, v0, or any AI coding agent. It contains every detail needed to build the full app. Copy-paste the entire thing.**

---

## 1. PROJECT OVERVIEW

Build a **Next.js 14+ (App Router)** progressive web app called **"GainTrack"** — a deeply personalized calorie tracker, gym logger, career goal tracker, and daily habit dashboard designed for a specific user profile. This is NOT a generic fitness app — every default value, food database entry, UI copy, and metric is pre-configured for this exact person.

**Core philosophy:** The app should feel like a personal command center that makes the user WANT to open it every day. It should use gamification, streaks, visual progress, and motivational feedback to fight the user's self-described laziness. Dark theme, bold typography, satisfying micro-animations on every interaction.

---

## 2. USER PROFILE (hardcode as defaults)

```
Name: Samprit
Age: 24.5 years
Weight: 64 kg (starting)
Height: [ask on first launch / onboarding]
Body fat: ~14-17% (estimated)
Location: Kolkata, West Bengal, India
Occupation: Software developer (office job)
Training level: Intermediate (1-3 years consistent lifting)
Gym frequency: 3-4 days/week, ~1 hour per session
Gym split: Upper/Lower A/B rotation (Upper A, Lower A, Upper B, Lower B)
Gym timing: Variable — sometimes morning (7-8 AM), sometimes night (~9 PM)
Spinal condition: Spondylolysis (no heavy axial loading — no barbell deadlifts)
Supplement: Avvatar 100% Whey Protein (2 KG tub, ~57 servings)
Budget: Moderate — ₹371/day food budget, ~₹10,400/month
Hobbies: Guitar, electronics tinkering
Career focus: Software development, DSA/LeetCode practice
Bengali household: Family of 4, shared home-cooked meals
Key personality trait: Self-described as lazy about eating between office return and dinner
```

---

## 3. NUTRITION TARGETS (pre-configured)

```
Daily calories: 2,400 – 2,600 kcal (lean bulk: +150-250 over maintenance)
Daily protein: 128 – 141g (2.0 – 2.2 g/kg)
Daily carbs: ~300-340g
Daily fat: ~65-75g
Water: 3.0 – 3.5 L/day
Weight gain target: 0.15 – 0.3 kg/week
Protein distribution: 4-5 meals, 25-40g protein each
```

---

## 4. TECH STACK

```
Framework:        Next.js 14+ (App Router, Server Components where applicable)
Language:         TypeScript (strict mode)
Styling:          Tailwind CSS + Framer Motion for animations
State:            Zustand for global state
Database:         Supabase (PostgreSQL) OR local SQLite via better-sqlite3 for offline-first
                  (Alternatively: use localStorage + IndexedDB for a fully client-side version)
Auth:             NextAuth.js or Supabase Auth (simple email/password, or even just a PIN lock)
Charts:           Recharts or Chart.js for data visualization
PWA:              next-pwa for installability + offline support
Notifications:    Web Push API for meal/water/workout reminders
Date handling:    date-fns or dayjs
Icons:            Lucide React
Font:             "Space Grotesk" for headings + "Inter" for body (or any bold + clean pairing)
```

---

## 5. CORE FEATURES — DETAILED SPECIFICATIONS

---

### 5A. DASHBOARD (Home Screen)

The first thing the user sees. A single-scroll command center showing today's status at a glance.

**Layout:**
```
┌─────────────────────────────────────────────┐
│  Good morning, Samprit          [date] [⚙]  │
│  ─────────────────────────────────────────── │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│  │ 🔥 Day  │ │ ⚡ XP    │ │ 🏆 Level│       │
│  │ Streak  │ │ Points  │ │         │       │
│  │   14    │ │  2,450  │ │   7     │       │
│  └─────────┘ └─────────┘ └─────────┘       │
│                                              │
│  ┌──── TODAY'S NUTRITION ──────────────────┐ │
│  │  Calories   [████████░░░]  1,847/2,500  │ │
│  │  Protein    [██████░░░░░]    89/135     │ │
│  │  Carbs      [███████░░░░]   245/320    │ │
│  │  Fat        [█████░░░░░░]    42/70     │ │
│  │  Water      [████░░░░░░░]  1.5L/3.2L   │ │
│  └─────────────────────────────────────────┘ │
│                                              │
│  ┌──── MEALS LOGGED TODAY ─────────────────┐ │
│  │ ✅ Breakfast  — Power Shake      44g P  │ │
│  │ ✅ Snack      — Eggs + Chana     23g P  │ │
│  │ ⬜ Lunch      — not yet logged          │ │
│  │ ⬜ Eve Snack  — not yet logged          │ │
│  │ ⬜ Dinner     — not yet logged          │ │
│  │                   [+ Log Meal]          │ │
│  └─────────────────────────────────────────┘ │
│                                              │
│  ┌──── TODAY'S HABITS ─────────────────────┐ │
│  │ ✅ Morning shake consumed               │ │
│  │ ✅ Gym session (Upper A)                │ │
│  │ ⬜ Post-workout whey                    │ │
│  │ ⬜ Laziness fix shake                   │ │
│  │ ✅ 1 LeetCode problem                  │ │
│  │ ⬜ 30 min guitar practice              │ │
│  │ ⬜ 8 glasses water                     │ │
│  └─────────────────────────────────────────┘ │
│                                              │
│  ┌──── WEEKLY OVERVIEW ────────────────────┐ │
│  │  Mon  Tue  Wed  Thu  Fri  Sat  Sun      │ │
│  │  🟢   🟢   🟡   ⚫   ⚫   ⚫   ⚫      │ │
│  │  (green=all targets hit, yellow=partial)│ │
│  └─────────────────────────────────────────┘ │
│                                              │
│  [💪 Log Workout]  [🍽️ Log Meal]  [📊 Stats]│
└─────────────────────────────────────────────┘
```

**Dynamic greeting** based on time:
- Before 12 PM: "Good morning, Samprit"
- 12–5 PM: "Good afternoon, Samprit"
- 5–9 PM: "Evening grind, Samprit"
- After 9 PM: "Late night hustle, Samprit"

**Motivational sub-text** that rotates daily, pulling from a bank of ~50 messages:
- "You've hit protein 3 days in a row. Don't break the chain."
- "48g protein yesterday. Your muscles deserve better today."
- "Upper B day — time to build that V-taper."
- "Rest day. Recovery IS growth."

---

### 5B. MEAL / CALORIE TRACKER

This is the most-used feature. Must be FAST to log — under 5 seconds for a common meal.

#### 5B.1 — Bengali Food Database (PRE-LOADED)

Ship the app with a **curated database of 150+ Indian/Bengali foods** with accurate macros. This is critical — generic food databases (like USDA) don't have "machher jhol" or "cholar dal". Each entry should have:

```typescript
interface FoodItem {
  id: string;
  name: string;              // "Rohu Machher Jhol"
  nameBengali?: string;      // "রুই মাছের ঝোল"
  category: 'protein' | 'carb' | 'fat' | 'meal' | 'snack' | 'drink' | 'supplement';
  servingSize: number;       // in grams
  servingUnit: string;       // "g" | "piece" | "cup" | "katori" | "scoop" | "tbsp"
  calories: number;          // per serving
  protein: number;           // per serving
  carbs: number;
  fat: number;
  fiber?: number;
  isFrequent: boolean;       // show in quick-add
  tags: string[];            // ["bengali", "fish", "lunch", "homemade"]
  costPerServing?: number;   // in INR
}
```

**Pre-loaded food entries (MUST include all of these):**

**Bengali Fish:**
- Rohu machher jhol (180g) — 30g P, 97 cal per 100g
- Katla machher kalia (180g) — 36g P
- Ilish bhapa (100g) — 21g P, 250 cal
- Chingri malai curry (150g) — 28g P
- Fish fry (1 piece, 80g) — 14g P

**Bengali Chicken/Meat:**
- Chicken kosha (180g) — 45g P
- Chicken jhol (150g) — 38g P
- Chicken curry (150g bone-in) — 30g P
- Egg curry / dimer dalna (per egg) — 6g P
- Mutton curry (100g) — 25g P
- Egg bhurji (3 eggs) — 18g P

**Dals & Legumes:**
- Masoor dal, thick (1 katori, 180g cooked) — 10g P
- Moong dal (1 katori) — 9g P
- Cholar dal (1 katori) — 8g P
- Rajma curry (1 katori) — 9g P
- Soya chunk curry (50g dry equivalent) — 26g P

**Rice & Carbs:**
- Cooked rice (150g / 1 cup) — 3g P, 195 cal
- Cooked rice (200g / large) — 4g P, 260 cal
- Roti (1 piece, 30g atta) — 3g P, 104 cal
- Mixed veg rice with chicken — 25g P, 450 cal
- Aloo jhol (1 serving) — 3g P

**Vegetables:**
- Aloo bhaja (1 serving) — 2g P, 150 cal
- Begun bhaja (1 serving) — 1g P, 120 cal
- Aloo potol (1 serving) — 3g P
- Mixed sabzi (1 serving) — 4g P

**Dairy:**
- Toned milk (200ml) — 6g P, 100 cal
- Toned milk (250ml) — 8g P, 130 cal
- Toned milk (300ml) — 10g P, 156 cal
- Plain curd (200g) — 7g P, 120 cal
- Paneer cubes (100g) — 18g P, 265 cal

**Snacks & Quick Protein:**
- Boiled egg (1) — 6g P, 78 cal
- Roasted chana (50g) — 11g P, 180 cal
- Peanuts (30g) — 8g P, 170 cal
- Makhana (30g) — 3g P, 100 cal
- Banana (1 medium) — 1g P, 105 cal
- Peanut butter (1 tbsp, 16g) — 4g P, 94 cal

**Supplements & Shakes:**
- Avvatar whey (1 scoop, 35g) — 24g P, 129 cal
- Avvatar whey + 200ml water — 24g P, 129 cal
- Avvatar whey + 250ml milk — 32g P, 259 cal
- Sattu (2 tbsp, 20g) — 4g P, 76 cal
- Sattu (4 tbsp, 40g) — 8g P, 152 cal
- Sattu shake with milk (40g sattu + 200ml milk) — 15g P, 252 cal

**Pre-configured combo meals (one-tap logging):**
- "Morning Power Shake" — milk 300ml + oats 30g + PB 1tbsp + 1 banana + 2 tbsp sattu = 25g P, 600 cal
- "Morning Power Shake + Whey" — above + 1 scoop whey = 49g P, 729 cal
- "Laziness Fix Shake" — 1 scoop whey + 250ml milk = 32g P, 259 cal
- "Laziness Fix + Eggs" — above + 2 boiled eggs = 44g P, 415 cal
- "Budget Laziness Fix" — 3 tbsp sattu + water + 2 eggs + chana = 30g P, 450 cal
- "Office Desk Snack" — 50g chana + 30g peanuts = 19g P, 350 cal
- "Fish Thali" — rice 200g + masoor dal + rohu 180g + sabzi = 42g P, 750 cal
- "Chicken Thali" — rice 200g + cholar dal + chicken 180g + sabzi = 54g P, 890 cal
- "Egg Dinner" — rice 150g + moong dal + dimer dalna (3 eggs) + sabzi = 33g P, 655 cal
- "Post-Workout Whey + Banana" — 1 scoop whey + water + 1 banana = 25g P, 234 cal
- "Haldi Doodh" — 250ml warm milk + turmeric = 8g P, 130 cal
- "Roti + Egg Bhurji" — 2 rotis + 3-egg bhurji = 24g P, 420 cal

#### 5B.2 — Meal Logging UX

**Quick-log flow (must be under 5 seconds for frequent meals):**

1. Tap [+ Log Meal] → shows meal slot selector (Breakfast / Morning Snack / Lunch / Evening Snack / Dinner / Late Night)
2. Shows "Frequent Foods" grid at top (6-8 most logged items as large tap targets)
3. Below that: "Combo Meals" section with pre-built meals as single-tap cards
4. Below that: Search bar with fuzzy search across the food database
5. Tap any food → shows serving size adjuster (slider or +/- buttons) → Confirm

**Adjustable servings:** Slider from 0.5x to 3x of the default serving. Show live macro recalculation as slider moves.

**Custom food entry:** "Can't find it? Add custom food" → manual entry form for name, calories, protein, carbs, fat, serving size.

**Meal time slots with smart defaults:**
```
Breakfast:      6:00 - 9:00 AM
Morning Snack:  9:30 - 11:30 AM
Lunch:          12:00 - 2:30 PM
Evening Snack:  4:00 - 7:00 PM   ← THE LAZINESS FIX slot
Dinner:         7:30 - 10:30 PM
Late Night:     10:30 PM - 12:00 AM
```

**Smart nudges/reminders (push notifications via PWA):**
- If "Evening Snack" slot is empty by 6:30 PM: "Grab that whey shake from the fridge! 32g protein in 15 seconds."
- If protein is below 60g by 5 PM: "You're at 58g protein. Evening snack + dinner need to cover 75g. Plan accordingly."
- If a gym day and no post-workout meal logged within 1 hour: "Post-workout window closing! Time for whey + banana."

#### 5B.3 — Water Tracker

Simple tap-to-add interface:
- Each tap = 250ml (one glass)
- Visual: show glasses filling up (12-14 glasses to hit 3.2L)
- Show a water wave animation that rises through the day
- Smart reminder every 2 hours if behind pace

---

### 5C. GYM / WORKOUT TRACKER

#### 5C.1 — Pre-loaded Workout Templates

Four workout templates pre-configured based on the Upper/Lower A/B split:

**Upper A (Strength Focus):**
```
1. Barbell Bench Press      — 4×6-8 @ RPE 7-8
2. Barbell Row              — 4×6-8 @ RPE 7-8
3. Seated Dumbbell OHP      — 3×8-12 @ RPE 8
4. Lat Pulldown             — 3×8-12 @ RPE 8
5. Incline Dumbbell Curl    — 3×10-15 @ RPE 8-9
6. Overhead Tricep Extension— 3×10-15 @ RPE 8-9
7. Lateral Raises           — 3×15-20 @ RPE 9
8. Face Pulls               — 3×15-20 @ RPE 8
```

**Lower A (Strength Focus):**
```
1. Barbell Back Squat       — 4×6-8 @ RPE 7-8
2. Cable Pull-Through       — 3×10-12 @ RPE 8  (replaces RDL due to spondylolysis)
3. Leg Press                — 3×8-12 @ RPE 8
4. Lying Leg Curl           — 3×10-15 @ RPE 8-9
5. Standing Calf Raise      — 4×12-15 @ RPE 9
6. Hanging Leg Raise        — 3×10-15
```

**Upper B (Hypertrophy Focus):**
```
1. Incline Dumbbell Press   — 4×8-12 @ RPE 8
2. Cable Row                — 4×8-12 @ RPE 8
3. Arnold Press             — 3×10-15 @ RPE 8-9
4. Close-Grip Lat Pulldown  — 3×10-15 @ RPE 8-9
5. Hammer Curls             — 3×10-15 @ RPE 9
6. Rope Pushdown            — 3×10-15 @ RPE 9
7. Cable Lateral Raise      — 3×15-20 @ RPE 9
8. Rear Delt Fly            — 3×15-20 @ RPE 8-9
```

**Lower B (Hypertrophy Focus):**
```
1. Bulgarian Split Squat    — 3×8-12 each leg @ RPE 8
2. Hip Thrust               — 4×10-12 @ RPE 8
3. Leg Extension            — 3×12-15 @ RPE 9
4. Seated Leg Curl          — 3×12-15 @ RPE 9
5. Seated Calf Raise        — 4×15-20 @ RPE 9
6. Cable Crunch             — 3×12-15
```

#### 5C.2 — Workout Logging UX

**Start Workout flow:**
1. Tap [💪 Log Workout] → shows the 4 templates as large cards
2. Also shows: "Rest Day" option and "Custom Workout" option
3. Select template → opens workout logger
4. For each exercise:
   - Shows exercise name, target sets × reps, and previous session's weight/reps
   - User logs: weight (kg) + reps for each set
   - Auto-calculates if user hit target or progressed
   - Shows a checkmark animation when a set is completed
   - "Add Set" button if user wants extra sets
5. Timer between sets (configurable: 90s for compounds, 60s for isolation)
6. End workout → shows summary card with:
   - Duration
   - Total volume (sets × reps × weight)
   - PRs hit (if any) with confetti animation
   - Estimated calories burned
   - Comparison to last session's volume

**Progressive overload tracking:**
- For each exercise, store history of weight × reps × sets
- Show a small trend arrow (↑ green / → yellow / ↓ red) next to each exercise indicating if the user is progressing, maintaining, or regressing
- Weekly volume per muscle group chart

**Deload detection:**
- If user has trained 5+ weeks without a deload, show a banner: "You've been pushing for 5 weeks straight. Consider a deload week — reduce volume 40-50% while maintaining loads."

---

### 5D. CAREER & LEARNING TRACKER

A dedicated tab for tracking career growth activities. The user is a software developer who practices DSA/LeetCode.

#### 5D.1 — Daily Career Habits

Trackable career habits (toggle on/off each day):
```
- [ ] LeetCode / DSA problem solved (with count: 0, 1, 2, 3+)
- [ ] Coding project work (minutes: 0, 15, 30, 45, 60, 90, 120+)
- [ ] Technical reading / article / documentation (minutes)
- [ ] System design study (minutes)
- [ ] Open source contribution
- [ ] Portfolio / blog update
```

#### 5D.2 — LeetCode Progress Board

```typescript
interface LeetCodeEntry {
  date: string;
  problemName: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;        // "Arrays", "HashMap", "DP", "Trees", "Graphs", etc.
  solved: boolean;      // did they solve it independently?
  timeMinutes: number;  // how long it took
  notes?: string;       // brief notes on approach or key insight
}
```

**Visualizations:**
- GitHub-style contribution heatmap for LeetCode (green squares for days with problems solved)
- Pie chart: problems by difficulty (Easy / Medium / Hard)
- Pie chart: problems by topic (to identify weak areas)
- Rolling 7-day and 30-day averages
- Total problems solved counter (with level-up celebrations at milestones: 50, 100, 150, 200, etc.)

#### 5D.3 — Career Goals Board (Kanban-style)

Simple 3-column Kanban:
```
| TODO              | IN PROGRESS        | DONE               |
|-------------------|--------------------|---------------------|
| Learn Redis       | LeetCode 150 set   | Prefix sum mastered |
| System design     | Portfolio website   | Java collections    |
| AWS fundamentals  |                    |                     |
```

- Drag and drop cards between columns
- Each card can have: title, description, priority (low/med/high), target date
- Celebrate when a card moves to DONE (confetti + XP points)

---

### 5E. HABIT TRACKER

A flexible daily habit tracker. Habits are organized by life area.

#### 5E.1 — Pre-configured Habits

**Fitness & Nutrition:**
- Morning shake consumed
- Gym session completed
- Post-workout protein taken
- Laziness fix (evening snack) consumed
- Protein target hit (auto-calculated from meal logs)
- Calorie target hit (auto-calculated)
- Water target hit (auto-calculated from water tracker)
- Creatine taken (5g)

**Career & Growth:**
- LeetCode problem solved
- Coding / project work (30+ min)
- Technical reading (15+ min)

**Lifestyle & Wellness:**
- Guitar practice (15+ min)
- 7+ hours sleep
- No junk food
- Walked 5000+ steps (manual entry or phone pedometer integration)
- Journaling / reflection (5 min)

#### 5E.2 — Habit Visualization

- **Daily view:** Checklist with satisfying toggle animations (checkbox fills with color + haptic feedback on mobile)
- **Weekly heatmap:** 7-column grid, each habit is a row, cells colored by completion (green = done, red = missed, gray = rest day)
- **Monthly calendar view:** Each day is a dot. Color = overall completion percentage
- **Streak counter per habit:** Show current streak + longest streak
- **"Perfect Day" badge:** If ALL habits are checked, show a special golden badge on that date with a satisfying animation

---

### 5F. GAMIFICATION & MOTIVATION ENGINE

This is what keeps the user coming back. Make it feel like leveling up in a game.

#### 5F.1 — XP System

```
+10 XP  — Log any meal
+15 XP  — Hit protein target for a meal (30g+)
+25 XP  — Complete a gym session
+50 XP  — Hit ALL daily nutrition targets (cal + protein + water)
+10 XP  — Each habit checked off
+100 XP — Perfect Day (all habits + all nutrition targets)
+20 XP  — Solve a LeetCode problem
+50 XP  — Solve a Hard LeetCode problem
+5 XP   — Log water (per 500ml)
```

#### 5F.2 — Level System

```
Level 1:   0 XP      — "Beginner"
Level 2:   500 XP    — "Getting Consistent"
Level 3:   1,500 XP  — "Building Momentum"
Level 4:   3,000 XP  — "Habit Former"
Level 5:   5,000 XP  — "Discipline Machine"
Level 6:   8,000 XP  — "Iron Will"
Level 7:   12,000 XP — "Beast Mode"
Level 8:   18,000 XP — "Elite"
Level 9:   25,000 XP — "Unstoppable"
Level 10:  35,000 XP — "Legendary"
```

- Show XP progress bar on dashboard
- Level-up celebration: full-screen animation + sound effect
- Level badge displayed on dashboard

#### 5F.3 — Streak System

- **Daily streak:** Increments if user logs at least: 1 meal + 1 habit checked + water > 1.5L
- **Gym streak:** Count of consecutive gym sessions without missing a planned session
- **Protein streak:** Consecutive days hitting 128g+ protein
- **Perfect week:** If all 7 days in a week have >80% habit completion
- **Show streak-at-risk warnings:** "You haven't logged anything today. Your 12-day streak is at risk!"

#### 5F.4 — Achievement Badges

Unlock special badges for milestones:
```
🥚 "First Log"         — Log your first meal
🔥 "On Fire"           — 7-day streak
⚡ "Protein Machine"   — Hit protein target 14 days in a row
🏋️ "Iron Regular"      — Complete 20 gym sessions
💧 "Hydrated"          — Hit water target 7 days straight
🧠 "Problem Solver"    — Solve 50 LeetCode problems
🎸 "Rockstar"          — 30 days of guitar practice logged
🏆 "Perfect Month"     — 25+ perfect days in a month
💎 "Centurion"         — 100-day daily streak
🐉 "Dragon"            — Reach Level 10
```

---

### 5G. ANALYTICS & PROGRESS DASHBOARD

A dedicated stats page with rich visualizations.

#### 5G.1 — Nutrition Analytics

- **Daily macro breakdown** — stacked bar chart (protein/carbs/fat) for last 7/30/90 days
- **Protein trend line** — line chart with 135g target line, showing actual intake over time
- **Calorie trend** — line chart with 2,500 kcal target band (2,400-2,600 shaded)
- **Meal distribution** — pie chart showing which meal slots contribute most protein
- **"Laziness fix" compliance** — percentage of days the evening snack slot was logged
- **Most logged foods** — ranked list of top 10 foods by frequency
- **Cost tracker** — estimated daily food spending based on food costs in the database

#### 5G.2 — Body Progress

- **Weight chart** — weekly weigh-ins plotted as a line chart with 0.15-0.3 kg/week trendline
- **Body measurements** (optional, logged manually): chest, arms, waist, shoulders
- **Progress photo timeline** — upload front/side photos monthly, displayed as a before/after slider
- **Estimated body fat** (using Navy method if waist + neck measurements provided)

#### 5G.3 — Workout Analytics

- **Volume per muscle group per week** — grouped bar chart
- **1RM estimates** for main lifts (bench, squat, OHP) calculated from best sets using Epley formula
- **Exercise progression charts** — for each exercise, plot weight × reps over time
- **Training frequency heatmap** — calendar view of gym days
- **Session duration trend**

#### 5G.4 — Career Analytics

- **LeetCode heatmap** — GitHub-style contribution grid
- **Problems by topic** — radar chart showing coverage across DSA topics
- **Weekly coding hours** — bar chart
- **Career goals progress** — percentage of Kanban cards in DONE column

#### 5G.5 — Habit Analytics

- **Overall habit completion rate** — percentage over 7/30/90 days
- **Per-habit completion rate** — ranked bar chart
- **Best day of week** — which weekday has highest completion
- **Streaks leaderboard** — list all habits ranked by current streak

---

## 6. UI / DESIGN SPECIFICATIONS

### 6.1 — Theme

**Dark mode primary.** The app must feel premium, motivating, and distinctly NOT like a clinical health app.

```css
/* Color Palette */
--bg-primary:      #0A0A0F;      /* near-black with slight blue undertone */
--bg-secondary:    #12121A;      /* card backgrounds */
--bg-tertiary:     #1A1A25;      /* elevated surfaces */
--border:          #2A2A38;
--text-primary:    #E8E8F0;
--text-secondary:  #8888A0;
--text-muted:      #55556A;

/* Accent colors — each life area gets a signature color */
--accent-nutrition: #C5F467;     /* lime green for nutrition/food */
--accent-gym:       #FF6B6B;     /* coral red for gym/workouts */
--accent-career:    #6BC5FF;     /* sky blue for career/coding */
--accent-habits:    #C59DFF;     /* purple for habits */
--accent-water:     #47D4FF;     /* cyan for hydration */
--accent-streak:    #FFD700;     /* gold for streaks/achievements */

/* Gradients for cards */
--gradient-nutrition: linear-gradient(135deg, rgba(197,244,103,0.08), rgba(168,216,78,0.03));
--gradient-gym:       linear-gradient(135deg, rgba(255,107,107,0.08), rgba(255,179,71,0.03));
--gradient-career:    linear-gradient(135deg, rgba(107,197,255,0.08), rgba(107,197,255,0.03));
```

### 6.2 — Typography

```
Headings:  "Space Grotesk" or "Plus Jakarta Sans" — bold, modern
Body:      "Inter" or "DM Sans" — clean readability
Numbers:   "JetBrains Mono" or "Space Mono" — for all calorie/protein/weight numbers
```

### 6.3 — Animations (Framer Motion)

Every interaction should feel alive:

- **Page transitions:** slide-in from right (forward navigation), slide-in from left (back)
- **Meal logged:** Card slides up + protein count animates upward like a score counter
- **Habit toggled:** Checkbox fills with accent color + slight scale bounce (1.0 → 1.15 → 1.0)
- **Streak increment:** Number flips like an odometer
- **Level up:** Full-screen overlay with particle burst + level badge + "LEVEL UP" text
- **Progress bars:** Animate from 0 to current value on page load (spring physics)
- **PR hit in gym:** Confetti explosion + "NEW PR!" badge
- **Water glass:** Fills with a wave animation when tapped
- **Daily streak counter:** Flame icon that grows bigger with longer streaks (small flame at 1-3, medium at 4-7, large at 8-14, blazing at 15+)

### 6.4 — Mobile-First Responsive Design

- **Primary target: mobile PWA** (user will open this on phone at gym, kitchen, office)
- Bottom navigation bar with 5 tabs: Dashboard | Meals | Gym | Career | Profile
- All tap targets minimum 44×44px
- Swipe gestures: swipe left/right to navigate between days
- Pull-to-refresh on dashboard

---

## 7. DATA ARCHITECTURE

### 7.1 — Database Schema (Supabase/PostgreSQL)

```sql
-- User profile
CREATE TABLE user_profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  age NUMERIC,
  weight_kg NUMERIC,
  height_cm NUMERIC,
  target_calories INTEGER DEFAULT 2500,
  target_protein INTEGER DEFAULT 135,
  target_carbs INTEGER DEFAULT 320,
  target_fat INTEGER DEFAULT 70,
  target_water_ml INTEGER DEFAULT 3200,
  xp_total INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  daily_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Food database
CREATE TABLE foods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_bengali TEXT,
  category TEXT,
  serving_size NUMERIC,
  serving_unit TEXT,
  calories NUMERIC,
  protein NUMERIC,
  carbs NUMERIC,
  fat NUMERIC,
  fiber NUMERIC,
  is_frequent BOOLEAN DEFAULT false,
  is_combo BOOLEAN DEFAULT false,
  cost_inr NUMERIC,
  tags TEXT[]
);

-- Meal logs
CREATE TABLE meal_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profile(id),
  date DATE NOT NULL,
  meal_slot TEXT NOT NULL, -- 'breakfast', 'morning_snack', 'lunch', 'evening_snack', 'dinner', 'late_night'
  food_id UUID REFERENCES foods(id),
  food_name TEXT,          -- denormalized for custom entries
  servings NUMERIC DEFAULT 1,
  calories NUMERIC,
  protein NUMERIC,
  carbs NUMERIC,
  fat NUMERIC,
  logged_at TIMESTAMPTZ DEFAULT NOW()
);

-- Water logs
CREATE TABLE water_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profile(id),
  date DATE NOT NULL,
  amount_ml INTEGER,
  logged_at TIMESTAMPTZ DEFAULT NOW()
);

-- Workout sessions
CREATE TABLE workout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profile(id),
  date DATE NOT NULL,
  template TEXT,           -- 'upper_a', 'lower_a', 'upper_b', 'lower_b', 'custom', 'rest'
  duration_minutes INTEGER,
  notes TEXT,
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ
);

-- Exercise sets (child of workout_sessions)
CREATE TABLE exercise_sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES workout_sessions(id),
  exercise_name TEXT NOT NULL,
  set_number INTEGER,
  weight_kg NUMERIC,
  reps INTEGER,
  rpe NUMERIC,             -- rate of perceived exertion (6-10)
  is_pr BOOLEAN DEFAULT false
);

-- Habits
CREATE TABLE habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profile(id),
  name TEXT NOT NULL,
  category TEXT,           -- 'fitness', 'career', 'lifestyle'
  icon TEXT,               -- emoji or lucide icon name
  accent_color TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habit logs
CREATE TABLE habit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id UUID REFERENCES habits(id),
  user_id UUID REFERENCES user_profile(id),
  date DATE NOT NULL,
  completed BOOLEAN DEFAULT false,
  value NUMERIC,           -- optional: for quantitative habits (e.g., minutes)
  UNIQUE(habit_id, date)
);

-- LeetCode logs
CREATE TABLE leetcode_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profile(id),
  date DATE NOT NULL,
  problem_name TEXT,
  difficulty TEXT,         -- 'Easy', 'Medium', 'Hard'
  topic TEXT,              -- 'Arrays', 'HashMap', 'DP', 'Trees', 'Graphs', etc.
  solved BOOLEAN,
  time_minutes INTEGER,
  notes TEXT
);

-- Career goals (Kanban cards)
CREATE TABLE career_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profile(id),
  title TEXT NOT NULL,
  description TEXT,
  priority TEXT DEFAULT 'medium',  -- 'low', 'medium', 'high'
  status TEXT DEFAULT 'todo',      -- 'todo', 'in_progress', 'done'
  target_date DATE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Weight / body measurements log
CREATE TABLE body_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profile(id),
  date DATE NOT NULL,
  weight_kg NUMERIC,
  chest_cm NUMERIC,
  waist_cm NUMERIC,
  arm_cm NUMERIC,
  shoulder_cm NUMERIC,
  notes TEXT
);

-- Achievements
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profile(id),
  badge_id TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ DEFAULT NOW()
);

-- XP transactions
CREATE TABLE xp_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profile(id),
  amount INTEGER,
  reason TEXT,
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 8. PAGE STRUCTURE (App Router)

```
app/
├── layout.tsx              ← Root layout with bottom nav, dark theme, font imports
├── page.tsx                ← Dashboard (home)
├── meals/
│   ├── page.tsx            ← Meal log view for today (with date picker)
│   ├── add/page.tsx        ← Add meal flow (search, combos, quick-add)
│   └── food/[id]/page.tsx  ← Food detail / edit serving
├── gym/
│   ├── page.tsx            ← Workout history + start workout button
│   ├── session/page.tsx    ← Active workout logger
│   └── exercise/[name]/page.tsx ← Exercise history + progression chart
├── career/
│   ├── page.tsx            ← Career dashboard (LeetCode + Kanban)
│   ├── leetcode/add/page.tsx  ← Log a LeetCode problem
│   └── goals/page.tsx      ← Full Kanban board
├── habits/
│   ├── page.tsx            ← Daily habit checklist + weekly heatmap
│   └── manage/page.tsx     ← Add/edit/reorder habits
├── stats/
│   ├── page.tsx            ← Analytics overview
│   ├── nutrition/page.tsx  ← Nutrition deep dive
│   ├── body/page.tsx       ← Body progress + photos
│   ├── gym/page.tsx        ← Workout analytics
│   └── career/page.tsx     ← Career analytics
├── profile/
│   └── page.tsx            ← Settings, targets, achievements, export data
├── api/
│   ├── meals/route.ts
│   ├── workouts/route.ts
│   ├── habits/route.ts
│   ├── leetcode/route.ts
│   ├── goals/route.ts
│   ├── water/route.ts
│   ├── body/route.ts
│   └── xp/route.ts
├── components/
│   ├── ui/                 ← Shared UI components (Button, Card, Modal, ProgressBar, etc.)
│   ├── dashboard/          ← Dashboard-specific components
│   ├── meals/              ← Meal tracker components
│   ├── gym/                ← Workout tracker components
│   ├── career/             ← Career tracker components
│   ├── habits/             ← Habit tracker components
│   ├── charts/             ← All chart/visualization components
│   ├── gamification/       ← XP bar, level badge, streak counter, achievement cards
│   └── layout/             ← Navigation, Header, BottomNav
├── lib/
│   ├── db.ts               ← Database connection + queries
│   ├── foods-seed.ts       ← All 150+ Bengali food entries as seed data
│   ├── xp.ts               ← XP calculation logic
│   ├── achievements.ts     ← Achievement unlock logic
│   ├── streak.ts           ← Streak calculation logic
│   └── utils.ts            ← Date helpers, macro calculators, formatting
├── stores/
│   ├── useAppStore.ts      ← Zustand global store
│   └── useWorkoutStore.ts  ← Active workout session state
└── types/
    └── index.ts            ← All TypeScript interfaces
```

---

## 9. KEY INTERACTIONS TO GET RIGHT

### 9.1 — The "Evening Snack" Nudge

This is the MOST IMPORTANT feature in the app. The user's biggest problem is not eating between office and dinner. The app should:

1. At 5:30 PM: Show a notification: "Heading home soon? Don't forget to prep that whey shake!"
2. At 6:15 PM: Push notification: "🥤 Laziness fix time! Grab the shake from the fridge + 2 eggs = 44g protein in 15 seconds."
3. On the dashboard, if it's between 5-8 PM and evening snack is not logged, show a prominent banner:
   ```
   ┌─────────────────────────────────────┐
   │ ⚠️ PROTEIN GAP ALERT               │
   │ You're at 67g protein today.        │
   │ Evening snack can add 32-44g.       │
   │ [Log Laziness Fix Now →]            │
   └─────────────────────────────────────┘
   ```

### 9.2 — Smart Post-Workout Prompt

When user completes a gym session:
1. Immediately show: "Great session! Time for post-workout nutrition."
2. Offer one-tap logging: "1 scoop Avvatar whey + banana" (25g P, 234 cal)
3. If night gym (session ended after 9 PM): "Late session! Make dinner count — aim for 35-40g protein."

### 9.3 — Weekly Weigh-In Prompt

Every Monday morning, show a card: "Weekly weigh-in! Step on the scale and log your weight."
- If weight increased 0.15-0.3 kg: "Perfect pace — right on track for lean gains!"
- If weight increased >0.5 kg: "Gaining a bit fast — might want to trim 100-150 kcal."
- If weight decreased: "Weight dropped. Are you eating enough? Check your calorie averages."
- If same: "Weight stable. If muscle is the goal, try adding 100 kcal/day."

---

## 10. ONBOARDING FLOW (first launch)

```
Screen 1: "Welcome to GainTrack" + app logo animation
Screen 2: "Let's personalize" → confirm/edit: name, age, weight, height
Screen 3: "Your targets" → show pre-filled nutrition targets, allow adjustment
Screen 4: "Your workout split" → show Upper/Lower A/B, allow customization
Screen 5: "Your habits" → show pre-configured habits, allow toggle/add
Screen 6: "Notifications" → request push notification permission
Screen 7: "You're all set!" → show Level 1 badge + "Let's crush it" CTA
```

---

## 11. OFFLINE-FIRST BEHAVIOR

Since the user may be at the gym without stable wifi:
- All food database entries cached in IndexedDB
- Meal logs, workout logs, and habit toggles work offline
- Sync to server when connection is restored
- PWA with service worker for full offline capability
- Show subtle "offline" indicator in header when disconnected

---

## 12. NICE-TO-HAVES (Phase 2)

- **AI meal recognition:** Take a photo of Bengali food → auto-detect items using Claude API
- **Barcode scanner:** Scan packaged food barcodes using device camera
- **Social sharing:** Export weekly progress as a shareable image card
- **Spotify integration:** Show "Now Playing" during workout session
- **Export to CSV:** Download all data as spreadsheets
- **Dark/light theme toggle** (default dark, but option for light)
- **Bengali language toggle** for food names and UI text
- **Sync with Hevy app** via API (if available) to import workout data
- **Apple Health / Google Fit** integration for step count and sleep

---

## 13. DEPLOYMENT

- **Vercel** for hosting (free tier works for personal use)
- **Supabase** free tier for database (sufficient for single user)
- **Custom domain** (optional): gaintrack.vercel.app or personal domain
- Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 14. SUMMARY: WHAT MAKES THIS APP DIFFERENT

This is NOT another generic calorie counter. It's different because:

1. **Pre-loaded with Bengali food** — No searching "chicken curry" and getting American recipes. Every machher jhol, cholar dal, and begun bhaja is already in the database with accurate macros.

2. **Knows the user's exact problem** — The "laziness fix" system is built specifically to solve the post-office protein void, the single biggest bottleneck in the user's nutrition.

3. **Combo meals for speed** — One tap to log "Morning Power Shake" instead of entering 6 separate ingredients. Under 5 seconds per log.

4. **Gamification that actually works** — XP, levels, streaks, badges, and celebrations create a dopamine loop that fights the user's self-described laziness.

5. **Career tracking built in** — LeetCode progress, coding hours, and a Kanban board in the same app where fitness lives, creating a single "life command center."

6. **Smart, contextual nudges** — The app knows when it's 6 PM and evening snack isn't logged. It knows when a gym session just ended. It speaks to the user's specific situation, not generic advice.

7. **Budget-aware** — Food entries include cost in INR. The dashboard can show estimated daily food spending against the ₹371/day budget.

---

**END OF PROMPT. Copy this entire document into Claude Code, Cursor, or any AI coding agent and let it build. The more context you give the AI, the better the output. This prompt contains everything.**
