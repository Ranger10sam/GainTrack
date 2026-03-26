'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { CheckSquare, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import Link from 'next/link';
import type { Habit } from '@/types';
import Card from '@/components/ui/Card';
import HabitRow from '@/components/habits/HabitRow';
import WeeklyHeatmap from '@/components/habits/WeeklyHeatmap';
import PerfectDayBadge from '@/components/habits/PerfectDayBadge';

// ─── Constants ─────────────────────────────────────────────────────────────────

const HABITS_STORAGE_KEY = 'gaintrack-habits';
const HABIT_LOGS_STORAGE_KEY = 'gaintrack-habit-logs';

const CATEGORY_CONFIG: Record<string, { label: string; accent: string }> = {
  fitness: { label: 'Fitness & Nutrition', accent: '#C5F467' },
  career: { label: 'Career & Growth', accent: '#6BC5FF' },
  lifestyle: { label: 'Lifestyle & Wellness', accent: '#C59DFF' },
};

const DEFAULT_HABITS: Habit[] = [
  { id: 'h1', user_id: '', name: 'Morning shake consumed', category: 'fitness', icon: '🥤', accent_color: '#C5F467', is_active: true, created_at: '' },
  { id: 'h2', user_id: '', name: 'Gym session completed', category: 'fitness', icon: '🏋️', accent_color: '#C5F467', is_active: true, created_at: '' },
  { id: 'h3', user_id: '', name: 'Post-workout protein taken', category: 'fitness', icon: '💪', accent_color: '#C5F467', is_active: true, created_at: '' },
  { id: 'h4', user_id: '', name: 'Laziness fix consumed', category: 'fitness', icon: '⚡', accent_color: '#C5F467', is_active: true, created_at: '' },
  { id: 'h5', user_id: '', name: 'Creatine taken', category: 'fitness', icon: '💊', accent_color: '#C5F467', is_active: true, created_at: '' },
  { id: 'h6', user_id: '', name: 'LeetCode problem solved', category: 'career', icon: '🧠', accent_color: '#6BC5FF', is_active: true, created_at: '' },
  { id: 'h7', user_id: '', name: 'Coding/project work (30+ min)', category: 'career', icon: '💻', accent_color: '#6BC5FF', is_active: true, created_at: '' },
  { id: 'h8', user_id: '', name: 'Technical reading (15+ min)', category: 'career', icon: '📖', accent_color: '#6BC5FF', is_active: true, created_at: '' },
  { id: 'h9', user_id: '', name: 'Guitar practice (15+ min)', category: 'lifestyle', icon: '🎸', accent_color: '#C59DFF', is_active: true, created_at: '' },
  { id: 'h10', user_id: '', name: '7+ hours sleep', category: 'lifestyle', icon: '😴', accent_color: '#C59DFF', is_active: true, created_at: '' },
  { id: 'h11', user_id: '', name: 'No junk food', category: 'lifestyle', icon: '🚫', accent_color: '#C59DFF', is_active: true, created_at: '' },
  { id: 'h12', user_id: '', name: '5000+ steps', category: 'lifestyle', icon: '🚶', accent_color: '#C59DFF', is_active: true, created_at: '' },
  { id: 'h13', user_id: '', name: 'Journaling', category: 'lifestyle', icon: '📓', accent_color: '#C59DFF', is_active: true, created_at: '' },
];

// ─── Types ─────────────────────────────────────────────────────────────────────

interface HabitLogEntry {
  habitId: string;
  date: string;
  completed: boolean;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function toDateStr(d: Date): string {
  return d.toISOString().split('T')[0];
}

function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() + n);
  return result;
}

function getWeekDates(anchorDate: Date): string[] {
  const day = anchorDate.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = addDays(anchorDate, mondayOffset);
  return Array.from({ length: 7 }, (_, i) => toDateStr(addDays(monday, i)));
}

function formatDateDisplay(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

function loadHabits(): Habit[] {
  if (typeof window === 'undefined') return DEFAULT_HABITS;
  try {
    const stored = localStorage.getItem(HABITS_STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(DEFAULT_HABITS));
  return DEFAULT_HABITS;
}

function loadLogs(): HabitLogEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(HABIT_LOGS_STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return [];
}

function saveLogs(logs: HabitLogEntry[]) {
  localStorage.setItem(HABIT_LOGS_STORAGE_KEY, JSON.stringify(logs));
}

// ─── Component ─────────────────────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100, damping: 15 } },
};

export default function HabitsPage() {
  const [selectedDate, setSelectedDate] = useState(() => toDateStr(new Date()));
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLogEntry[]>([]);
  const [mounted, setMounted] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    setHabits(loadHabits());
    setLogs(loadLogs());
    setMounted(true);
  }, []);

  // Re-read habits when page regains focus (in case they were edited in /manage)
  useEffect(() => {
    function onFocus() {
      setHabits(loadHabits());
    }
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const activeHabits = useMemo(() => habits.filter((h) => h.is_active), [habits]);

  const isToday = selectedDate === toDateStr(new Date());

  // ─── Derived data ──────────────────────────────────────────────────────────

  const isCompleted = useCallback(
    (habitId: string) => logs.some((l) => l.habitId === habitId && l.date === selectedDate && l.completed),
    [logs, selectedDate],
  );

  const completedCount = useMemo(
    () => activeHabits.filter((h) => isCompleted(h.id)).length,
    [activeHabits, isCompleted],
  );

  const isPerfectDay = activeHabits.length > 0 && completedCount === activeHabits.length;

  // ─── Streak calculation ────────────────────────────────────────────────────

  const getStreak = useCallback(
    (habitId: string) => {
      let streak = 0;
      let d = new Date(selectedDate + 'T12:00:00');
      // Start from selectedDate going backwards
      while (true) {
        const dateStr = toDateStr(d);
        const found = logs.find((l) => l.habitId === habitId && l.date === dateStr && l.completed);
        if (found) {
          streak++;
          d = addDays(d, -1);
        } else {
          break;
        }
      }
      return streak;
    },
    [logs, selectedDate],
  );

  // ─── Weekly heatmap data ───────────────────────────────────────────────────

  const weekDates = useMemo(() => getWeekDates(new Date(selectedDate + 'T12:00:00')), [selectedDate]);

  const heatmapData = useMemo(() => {
    const data: Record<string, Record<string, boolean>> = {};
    const today = toDateStr(new Date());
    for (const dateStr of weekDates) {
      // Only show data for dates up to today
      if (dateStr > today) continue;
      data[dateStr] = {};
      for (const habit of activeHabits) {
        const entry = logs.find((l) => l.habitId === habit.id && l.date === dateStr);
        data[dateStr][habit.name] = entry ? entry.completed : false;
      }
    }
    return data;
  }, [weekDates, activeHabits, logs]);

  // ─── Handlers ──────────────────────────────────────────────────────────────

  function handleToggle(habitId: string) {
    setLogs((prev) => {
      const existingIdx = prev.findIndex((l) => l.habitId === habitId && l.date === selectedDate);
      let next: HabitLogEntry[];
      if (existingIdx >= 0) {
        next = prev.map((l, i) =>
          i === existingIdx ? { ...l, completed: !l.completed } : l,
        );
      } else {
        next = [...prev, { habitId, date: selectedDate, completed: true }];
      }
      saveLogs(next);
      return next;
    });
  }

  function navigateDate(offset: number) {
    const d = addDays(new Date(selectedDate + 'T12:00:00'), offset);
    setSelectedDate(toDateStr(d));
  }

  // ─── Grouped habits ───────────────────────────────────────────────────────

  const grouped = useMemo(() => {
    const groups: Record<string, Habit[]> = {};
    for (const habit of activeHabits) {
      if (!groups[habit.category]) groups[habit.category] = [];
      groups[habit.category].push(habit);
    }
    return groups;
  }, [activeHabits]);

  // ─── Progress ring ─────────────────────────────────────────────────────────

  const total = activeHabits.length;
  const progress = total > 0 ? completedCount / total : 0;
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  if (!mounted) return null;

  return (
    <motion.div
      className="px-4 pt-6 pb-24 space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckSquare size={22} className="text-accent-habits" />
          <h1 className="text-xl font-bold font-[family-name:var(--font-space-grotesk)] text-[#E8E8F0]">
            Daily Habits
          </h1>
        </div>
        <Link
          href="/habits/manage"
          className="p-2 rounded-lg bg-[#1A1A25] border border-[#2A2A38] text-[#8888A0] hover:text-[#E8E8F0] transition-colors"
        >
          <Settings size={18} />
        </Link>
      </motion.div>

      {/* Date navigation */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center justify-between bg-[#12121A] border border-[#2A2A38] rounded-xl px-4 py-2.5">
          <button onClick={() => navigateDate(-1)} className="p-1 text-[#8888A0] hover:text-[#E8E8F0]">
            <ChevronLeft size={20} />
          </button>
          <div className="text-center">
            <span className="text-sm font-medium text-[#E8E8F0]">
              {formatDateDisplay(selectedDate)}
            </span>
            {isToday && (
              <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded-full bg-accent-habits/15 text-accent-habits">
                Today
              </span>
            )}
          </div>
          <button
            onClick={() => navigateDate(1)}
            className="p-1 text-[#8888A0] hover:text-[#E8E8F0] disabled:opacity-30"
            disabled={isToday}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </motion.div>

      {/* Overall completion + progress ring */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center gap-4">
            {/* Progress ring */}
            <div className="relative w-16 h-16 flex-shrink-0">
              <svg width="64" height="64" viewBox="0 0 64 64">
                {/* Background circle */}
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="#2A2A38"
                  strokeWidth="5"
                />
                {/* Progress arc */}
                <motion.circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke={isPerfectDay ? '#FFD700' : '#C59DFF'}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 32 32)"
                  initial={false}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold font-mono text-[#E8E8F0]">
                  {Math.round(progress * 100)}%
                </span>
              </div>
            </div>
            <div>
              <span className="text-lg font-bold text-[#E8E8F0]">
                {completedCount} of {total} completed
              </span>
              <p className="text-xs text-[#8888A0] mt-0.5">
                {total - completedCount === 0
                  ? 'All habits done for the day!'
                  : `${total - completedCount} remaining`}
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Perfect Day Badge */}
      <PerfectDayBadge isVisible={isPerfectDay} />

      {/* Habit list grouped by category */}
      {(['fitness', 'career', 'lifestyle'] as const).map((cat) => {
        const catHabits = grouped[cat];
        if (!catHabits || catHabits.length === 0) return null;
        const config = CATEGORY_CONFIG[cat];
        return (
          <motion.div key={cat} variants={itemVariants} className="space-y-2">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: config.accent }}
              />
              <h2
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: config.accent }}
              >
                {config.label}
              </h2>
            </div>
            <div className="space-y-1.5">
              {catHabits.map((habit) => (
                <HabitRow
                  key={habit.id}
                  habit={habit}
                  isCompleted={isCompleted(habit.id)}
                  onToggle={() => handleToggle(habit.id)}
                  streak={getStreak(habit.id)}
                />
              ))}
            </div>
          </motion.div>
        );
      })}

      {/* Weekly Heatmap */}
      <motion.div variants={itemVariants}>
        <Card>
          <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider mb-3">
            Weekly Heatmap
          </h2>
          <WeeklyHeatmap
            habits={activeHabits.map((h) => h.name)}
            completionData={heatmapData}
            weekDates={weekDates}
          />
        </Card>
      </motion.div>
    </motion.div>
  );
}
