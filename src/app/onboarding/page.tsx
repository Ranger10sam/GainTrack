'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Dumbbell,
  Target,
  CheckCircle2,
  Bell,
  Sparkles,
  Minus,
  Plus,
  Zap,
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import type { UserProfile, Habit } from '@/types';
import Button from '@/components/ui/Button';

// ─── Constants ──────────────────────────────────────────────────────────────────

const TOTAL_STEPS = 7;

const DEFAULT_PROFILE = {
  name: 'Samprit',
  age: 24.5,
  weight_kg: 64,
  height_cm: 0,
};

const DEFAULT_TARGETS = {
  target_calories: 2500,
  target_protein: 135,
  target_carbs: 320,
  target_fat: 70,
  target_water_ml: 3200,
};

const DEFAULT_HABITS: Array<{ id: string; name: string; category: 'fitness' | 'career' | 'lifestyle'; icon: string; accent_color: string; enabled: boolean }> = [
  { id: 'h1', name: 'Morning shake consumed', category: 'fitness', icon: '🥤', accent_color: '#C5F467', enabled: true },
  { id: 'h2', name: 'Gym session completed', category: 'fitness', icon: '🏋️', accent_color: '#C5F467', enabled: true },
  { id: 'h3', name: 'Post-workout protein taken', category: 'fitness', icon: '💪', accent_color: '#C5F467', enabled: true },
  { id: 'h4', name: 'Laziness fix consumed', category: 'fitness', icon: '⚡', accent_color: '#C5F467', enabled: true },
  { id: 'h5', name: 'Creatine taken', category: 'fitness', icon: '💊', accent_color: '#C5F467', enabled: true },
  { id: 'h6', name: 'LeetCode problem solved', category: 'career', icon: '🧠', accent_color: '#6BC5FF', enabled: true },
  { id: 'h7', name: 'Coding/project work (30+ min)', category: 'career', icon: '💻', accent_color: '#6BC5FF', enabled: true },
  { id: 'h8', name: 'Technical reading (15+ min)', category: 'career', icon: '📖', accent_color: '#6BC5FF', enabled: true },
  { id: 'h9', name: 'Guitar practice (15+ min)', category: 'lifestyle', icon: '🎸', accent_color: '#C59DFF', enabled: true },
  { id: 'h10', name: '7+ hours sleep', category: 'lifestyle', icon: '😴', accent_color: '#C59DFF', enabled: true },
  { id: 'h11', name: 'No junk food', category: 'lifestyle', icon: '🚫', accent_color: '#C59DFF', enabled: true },
  { id: 'h12', name: '5000+ steps', category: 'lifestyle', icon: '🚶', accent_color: '#C59DFF', enabled: true },
  { id: 'h13', name: 'Journaling', category: 'lifestyle', icon: '📓', accent_color: '#C59DFF', enabled: true },
];

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 300 : -300,
    opacity: 0,
  }),
};

// ─── Component ──────────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const router = useRouter();
  const { setUser, setOnboarded } = useAppStore();

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(0);

  // Step 2: Profile
  const [profile, setProfile] = useState(DEFAULT_PROFILE);

  // Step 3: Targets
  const [targets, setTargets] = useState(DEFAULT_TARGETS);

  // Step 5: Habits
  const [habits, setHabits] = useState(DEFAULT_HABITS);

  // Step 6: Notification permission
  const [notifGranted, setNotifGranted] = useState(false);

  const goNext = useCallback(() => {
    if (step < TOTAL_STEPS - 1) {
      setDirection(1);
      setStep((s) => s + 1);
    }
  }, [step]);

  const goBack = useCallback(() => {
    if (step > 0) {
      setDirection(-1);
      setStep((s) => s - 1);
    }
  }, [step]);

  const adjustTarget = (key: keyof typeof targets, amount: number) => {
    setTargets((t) => ({
      ...t,
      [key]: Math.max(0, t[key] + amount),
    }));
  };

  const toggleHabit = (id: string) => {
    setHabits((h) =>
      h.map((habit) => (habit.id === id ? { ...habit, enabled: !habit.enabled } : habit))
    );
  };

  const requestNotifications = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotifGranted(permission === 'granted');
    }
  };

  const handleComplete = () => {
    // Build user profile
    const userProfile: UserProfile = {
      id: crypto.randomUUID(),
      name: profile.name,
      age: profile.age,
      weight_kg: profile.weight_kg,
      height_cm: profile.height_cm,
      ...targets,
      xp_total: 0,
      level: 1,
      daily_streak: 0,
      longest_streak: 0,
      created_at: new Date().toISOString(),
    };

    // Save user to Zustand store (which persists to localStorage)
    setUser(userProfile);
    setOnboarded(true);

    // Save habits to localStorage
    const activeHabits: Habit[] = habits
      .filter((h) => h.enabled)
      .map((h) => ({
        id: h.id,
        user_id: userProfile.id,
        name: h.name,
        category: h.category,
        icon: h.icon,
        accent_color: h.accent_color,
        is_active: true,
        created_at: new Date().toISOString(),
      }));
    localStorage.setItem('gaintrack-habits', JSON.stringify(activeHabits));

    // Set onboarded flag
    localStorage.setItem('gaintrack-onboarded', 'true');

    // Save notification preferences
    localStorage.setItem(
      'gaintrack-notifications',
      JSON.stringify({
        mealReminder: true,
        workout: true,
        habit: true,
        streak: true,
      })
    );

    // Navigate to dashboard
    router.replace('/');
  };

  // ─── Step Renderers ─────────────────────────────────────────────────────────

  const renderStep = () => {
    switch (step) {
      case 0:
        return <StepWelcome onNext={goNext} />;
      case 1:
        return <StepProfile profile={profile} setProfile={setProfile} onNext={goNext} />;
      case 2:
        return (
          <StepTargets targets={targets} adjustTarget={adjustTarget} onNext={goNext} />
        );
      case 3:
        return <StepWorkoutSplit onNext={goNext} />;
      case 4:
        return <StepHabits habits={habits} toggleHabit={toggleHabit} onNext={goNext} />;
      case 5:
        return (
          <StepNotifications
            notifGranted={notifGranted}
            requestNotifications={requestNotifications}
            onNext={goNext}
          />
        );
      case 6:
        return <StepComplete onComplete={handleComplete} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0F] px-4 pt-8 pb-6">
      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2 mb-8">
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <motion.div
            key={i}
            className={`rounded-full transition-colors ${
              i === step
                ? 'w-8 h-2.5 bg-[#C5F467]'
                : i < step
                ? 'w-2.5 h-2.5 bg-[#C5F467]/50'
                : 'w-2.5 h-2.5 bg-[#2A2A38]'
            }`}
            layout
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          />
        ))}
      </div>

      {/* Back button */}
      {step > 0 && step < TOTAL_STEPS - 1 && (
        <button
          onClick={goBack}
          className="flex items-center gap-1 text-sm text-[#8888A0] mb-4 self-start"
        >
          <ArrowLeft size={16} /> Back
        </button>
      )}

      {/* Step content */}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="w-full"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Step Components ────────────────────────────────────────────────────────────

function StepWelcome({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
        className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#C5F467] to-[#6BC5FF] flex items-center justify-center mb-8 shadow-lg shadow-[#C5F467]/20"
      >
        <Zap size={48} className="text-black" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-3xl font-bold font-[family-name:var(--font-space-grotesk)] mb-3"
      >
        Welcome to{' '}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C5F467] to-[#6BC5FF]">
          GainTrack
        </span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="text-[#8888A0] text-sm max-w-xs mb-10"
      >
        Your personal life and muscle-building command center. Track nutrition, workouts, habits,
        and career growth - all in one place.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="w-full max-w-xs"
      >
        <Button fullWidth size="lg" onClick={onNext}>
          <div className="flex items-center justify-center gap-2">
            Get Started <ArrowRight size={18} />
          </div>
        </Button>
      </motion.div>
    </div>
  );
}

function StepProfile({
  profile,
  setProfile,
  onNext,
}: {
  profile: typeof DEFAULT_PROFILE;
  setProfile: React.Dispatch<React.SetStateAction<typeof DEFAULT_PROFILE>>;
  onNext: () => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)] mb-1">
          Let&apos;s personalize
        </h2>
        <p className="text-sm text-[#8888A0]">Tell us about yourself</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs text-[#8888A0] mb-1.5 block">Name</label>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
            className="w-full bg-[#12121A] border border-[#2A2A38] rounded-xl px-4 py-3 text-sm focus:border-[#C5F467] outline-none transition-colors"
            placeholder="Your name"
          />
        </div>

        <div>
          <label className="text-xs text-[#8888A0] mb-1.5 block">Age</label>
          <input
            type="number"
            step="0.1"
            value={profile.age}
            onChange={(e) =>
              setProfile((p) => ({ ...p, age: parseFloat(e.target.value) || 0 }))
            }
            className="w-full bg-[#12121A] border border-[#2A2A38] rounded-xl px-4 py-3 text-sm focus:border-[#C5F467] outline-none transition-colors"
            placeholder="Age"
          />
        </div>

        <div>
          <label className="text-xs text-[#8888A0] mb-1.5 block">Weight (kg)</label>
          <input
            type="number"
            step="0.5"
            value={profile.weight_kg}
            onChange={(e) =>
              setProfile((p) => ({ ...p, weight_kg: parseFloat(e.target.value) || 0 }))
            }
            className="w-full bg-[#12121A] border border-[#2A2A38] rounded-xl px-4 py-3 text-sm focus:border-[#C5F467] outline-none transition-colors"
            placeholder="Weight in kg"
          />
        </div>

        <div>
          <label className="text-xs text-[#8888A0] mb-1.5 block">Height (cm)</label>
          <input
            type="number"
            step="1"
            value={profile.height_cm || ''}
            onChange={(e) =>
              setProfile((p) => ({ ...p, height_cm: parseFloat(e.target.value) || 0 }))
            }
            className="w-full bg-[#12121A] border border-[#2A2A38] rounded-xl px-4 py-3 text-sm focus:border-[#C5F467] outline-none transition-colors"
            placeholder="Height in cm (optional)"
          />
        </div>
      </div>

      <Button fullWidth size="lg" onClick={onNext} disabled={!profile.name.trim()}>
        <div className="flex items-center justify-center gap-2">
          Continue <ArrowRight size={18} />
        </div>
      </Button>
    </div>
  );
}

function StepTargets({
  targets,
  adjustTarget,
  onNext,
}: {
  targets: typeof DEFAULT_TARGETS;
  adjustTarget: (key: keyof typeof DEFAULT_TARGETS, amount: number) => void;
  onNext: () => void;
}) {
  const targetFields: Array<{
    key: keyof typeof DEFAULT_TARGETS;
    label: string;
    unit: string;
    step: number;
    color: string;
  }> = [
    { key: 'target_calories', label: 'Calories', unit: 'kcal', step: 50, color: '#FFD700' },
    { key: 'target_protein', label: 'Protein', unit: 'g', step: 5, color: '#FF6B6B' },
    { key: 'target_carbs', label: 'Carbs', unit: 'g', step: 10, color: '#6BC5FF' },
    { key: 'target_fat', label: 'Fat', unit: 'g', step: 5, color: '#C59DFF' },
    { key: 'target_water_ml', label: 'Water', unit: 'ml', step: 100, color: '#4FC3F7' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)] mb-1">
          Your targets
        </h2>
        <p className="text-sm text-[#8888A0]">Adjust your daily nutrition goals</p>
      </div>

      <div className="space-y-4">
        {targetFields.map(({ key, label, unit, step, color }) => (
          <div
            key={key}
            className="bg-[#12121A] border border-[#2A2A38] rounded-xl p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">{label}</span>
              <span className="text-xs text-[#55556A]">{unit}</span>
            </div>
            <div className="flex items-center justify-between">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => adjustTarget(key, -step)}
                className="w-10 h-10 rounded-xl bg-[#1A1A25] border border-[#2A2A38] flex items-center justify-center"
              >
                <Minus size={16} className="text-[#8888A0]" />
              </motion.button>
              <span
                className="text-2xl font-bold font-mono"
                style={{ color }}
              >
                {targets[key].toLocaleString()}
              </span>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => adjustTarget(key, step)}
                className="w-10 h-10 rounded-xl bg-[#1A1A25] border border-[#2A2A38] flex items-center justify-center"
              >
                <Plus size={16} className="text-[#8888A0]" />
              </motion.button>
            </div>
          </div>
        ))}
      </div>

      <Button fullWidth size="lg" onClick={onNext}>
        <div className="flex items-center justify-center gap-2">
          Continue <ArrowRight size={18} />
        </div>
      </Button>
    </div>
  );
}

function StepWorkoutSplit({ onNext }: { onNext: () => void }) {
  const splits = [
    {
      label: 'Upper A',
      desc: 'Strength Focus',
      color: '#C5F467',
      exercises: 'Bench, Row, OHP, Pulldown, Laterals, Curls, Triceps',
    },
    {
      label: 'Lower A',
      desc: 'Strength Focus',
      color: '#6BC5FF',
      exercises: 'Squat, RDL, Leg Press, Leg Curl, Calf Raise, Plank',
    },
    {
      label: 'Upper B',
      desc: 'Hypertrophy Focus',
      color: '#C59DFF',
      exercises: 'Incline DB Press, Cable Row, DB OHP, Chin-ups, Face Pull, Curls, Triceps',
    },
    {
      label: 'Lower B',
      desc: 'Hypertrophy Focus',
      color: '#FFD700',
      exercises: 'Front Squat, BSS, Leg Ext, Leg Curl, Hip Thrust, Calf, Hanging Leg Raise',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)] mb-1">
          Your workout split
        </h2>
        <p className="text-sm text-[#8888A0]">Upper/Lower A/B rotation (4 day split)</p>
      </div>

      <div className="space-y-3">
        {splits.map(({ label, desc, color, exercises }) => (
          <div
            key={label}
            className="bg-[#12121A] border border-[#2A2A38] rounded-xl p-4"
          >
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-2 h-8 rounded-full"
                style={{ backgroundColor: color }}
              />
              <div>
                <p className="font-semibold text-sm" style={{ color }}>
                  {label}
                </p>
                <p className="text-[10px] text-[#55556A]">{desc}</p>
              </div>
              <Dumbbell size={16} className="ml-auto text-[#55556A]" />
            </div>
            <p className="text-xs text-[#8888A0] pl-5">{exercises}</p>
          </div>
        ))}
      </div>

      <Button fullWidth size="lg" onClick={onNext}>
        <div className="flex items-center justify-center gap-2">
          Looks good! <ArrowRight size={18} />
        </div>
      </Button>
    </div>
  );
}

function StepHabits({
  habits,
  toggleHabit,
  onNext,
}: {
  habits: typeof DEFAULT_HABITS;
  toggleHabit: (id: string) => void;
  onNext: () => void;
}) {
  const categories = [
    { key: 'fitness', label: 'Fitness & Nutrition', color: '#C5F467' },
    { key: 'career', label: 'Career & Growth', color: '#6BC5FF' },
    { key: 'lifestyle', label: 'Lifestyle & Wellness', color: '#C59DFF' },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)] mb-1">
          Your habits
        </h2>
        <p className="text-sm text-[#8888A0]">Toggle the habits you want to track daily</p>
      </div>

      {categories.map(({ key, label, color }) => (
        <div key={key}>
          <p className="text-xs font-semibold mb-2" style={{ color }}>
            {label}
          </p>
          <div className="space-y-2">
            {habits
              .filter((h) => h.category === key)
              .map((habit) => (
                <div
                  key={habit.id}
                  className="flex items-center justify-between bg-[#12121A] border border-[#2A2A38] rounded-xl px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{habit.icon}</span>
                    <span className="text-sm">{habit.name}</span>
                  </div>
                  <button
                    onClick={() => toggleHabit(habit.id)}
                    className={`relative w-11 h-6 rounded-full transition-colors ${
                      habit.enabled ? 'bg-[#C5F467]' : 'bg-[#2A2A38]'
                    }`}
                  >
                    <motion.div
                      className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm"
                      animate={{ left: habit.enabled ? 22 : 2 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </button>
                </div>
              ))}
          </div>
        </div>
      ))}

      <Button fullWidth size="lg" onClick={onNext}>
        <div className="flex items-center justify-center gap-2">
          Continue <ArrowRight size={18} />
        </div>
      </Button>
    </div>
  );
}

function StepNotifications({
  notifGranted,
  requestNotifications,
  onNext,
}: {
  notifGranted: boolean;
  requestNotifications: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="w-20 h-20 rounded-2xl bg-[#C59DFF]/20 flex items-center justify-center mb-6"
      >
        <Bell size={40} className="text-[#C59DFF]" />
      </motion.div>

      <h2 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)] mb-2">
        Stay on track
      </h2>
      <p className="text-sm text-[#8888A0] max-w-xs mb-8">
        Enable notifications to get meal reminders, workout alerts, and streak warnings so you never
        miss a day.
      </p>

      {!notifGranted ? (
        <Button fullWidth size="lg" variant="secondary" onClick={requestNotifications}>
          <div className="flex items-center justify-center gap-2">
            <Bell size={18} /> Enable Notifications
          </div>
        </Button>
      ) : (
        <div className="flex items-center gap-2 text-[#C5F467] mb-4">
          <CheckCircle2 size={20} />
          <span className="text-sm font-medium">Notifications enabled!</span>
        </div>
      )}

      <div className="mt-4 w-full">
        <Button fullWidth size="lg" onClick={onNext}>
          <div className="flex items-center justify-center gap-2">
            {notifGranted ? 'Continue' : 'Skip for now'} <ArrowRight size={18} />
          </div>
        </Button>
      </div>
    </div>
  );
}

function StepComplete({ onComplete }: { onComplete: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      {/* Celebration animation */}
      <motion.div
        className="relative mb-8"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 150, damping: 12, delay: 0.2 }}
      >
        {/* Sparkle particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-[#C5F467]"
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1.5, 0],
              x: Math.cos((i * Math.PI * 2) / 6) * 60,
              y: Math.sin((i * Math.PI * 2) / 6) * 60,
            }}
            transition={{ duration: 1, delay: 0.5 + i * 0.1, repeat: Infinity, repeatDelay: 2 }}
            style={{ left: '50%', top: '50%' }}
          />
        ))}

        <div className="w-28 h-28 rounded-full border-4 border-[#FFD700] bg-gradient-to-br from-[#1A1A25] to-[#12121A] flex items-center justify-center shadow-lg shadow-[#FFD700]/20">
          <div className="text-center">
            <span className="text-3xl font-bold font-mono text-[#FFD700]">1</span>
            <p className="text-[8px] text-[#FFD700] font-semibold">LEVEL</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <h2 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)] mb-2">
          You&apos;re all set!
        </h2>
        <p className="text-sm text-[#8888A0] max-w-xs mx-auto mb-2">
          Welcome to Level 1: Beginner. Your journey starts now.
        </p>
        <div className="flex items-center justify-center gap-1 text-[#C5F467] mb-8">
          <Sparkles size={14} />
          <span className="text-xs font-medium">0 XP earned so far</span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="w-full max-w-xs"
      >
        <Button fullWidth size="lg" onClick={onComplete}>
          <div className="flex items-center justify-center gap-2">
            <Zap size={18} /> Let&apos;s crush it!
          </div>
        </Button>
      </motion.div>
    </div>
  );
}
