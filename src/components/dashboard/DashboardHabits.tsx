'use client';

import { motion } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import type { Habit } from '@/types';

const DEFAULT_HABITS: Habit[] = [
  { id: 'h1', user_id: '', name: 'Morning shake consumed', category: 'fitness', icon: '🥤', accent_color: '#C5F467', is_active: true, created_at: '' },
  { id: 'h2', user_id: '', name: 'Gym session', category: 'fitness', icon: '🏋️', accent_color: '#FF6B6B', is_active: true, created_at: '' },
  { id: 'h3', user_id: '', name: 'Post-workout whey', category: 'fitness', icon: '💪', accent_color: '#C5F467', is_active: true, created_at: '' },
  { id: 'h4', user_id: '', name: 'Laziness fix shake', category: 'fitness', icon: '⚡', accent_color: '#FFD700', is_active: true, created_at: '' },
  { id: 'h5', user_id: '', name: '1 LeetCode problem', category: 'career', icon: '🧠', accent_color: '#6BC5FF', is_active: true, created_at: '' },
  { id: 'h6', user_id: '', name: '30 min guitar practice', category: 'lifestyle', icon: '🎸', accent_color: '#C59DFF', is_active: true, created_at: '' },
  { id: 'h7', user_id: '', name: '8 glasses water', category: 'fitness', icon: '💧', accent_color: '#47D4FF', is_active: true, created_at: '' },
];

export default function DashboardHabits() {
  const todayData = useAppStore((s) => s.todayData);
  const selectedDate = useAppStore((s) => s.selectedDate);
  const toggleHabitLog = useAppStore((s) => s.toggleHabitLog);

  const habits = DEFAULT_HABITS;

  function isCompleted(habitId: string): boolean {
    return todayData.habitLogs.some(
      (h) => h.habit_id === habitId && h.completed
    );
  }

  const completedCount = habits.filter((h) => isCompleted(h.id)).length;

  function handleToggle(habitId: string) {
    const currentlyCompleted = isCompleted(habitId);
    toggleHabitLog(habitId, selectedDate, !currentlyCompleted);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider">
          Habits
        </h2>
        <span className="text-xs font-mono text-[#8888A0]">
          {completedCount}/{habits.length}
        </span>
      </div>

      <div className="space-y-2">
        {habits.map((habit) => {
          const completed = isCompleted(habit.id);
          return (
            <button
              key={habit.id}
              onClick={() => handleToggle(habit.id)}
              className="flex items-center gap-3 w-full py-2 px-3 rounded-xl bg-[#12121A] border border-[#2A2A38] text-left transition-colors hover:bg-[#1A1A25]"
            >
              <motion.div
                className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 border ${
                  completed
                    ? 'bg-accent-nutrition/20 border-accent-nutrition/40'
                    : 'border-[#2A2A38]'
                }`}
                animate={completed ? { scale: [1, 1.2, 1] } : { scale: 1 }}
                transition={{ duration: 0.25 }}
              >
                {completed && (
                  <motion.svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    className="text-accent-nutrition"
                  >
                    <motion.path
                      d="M2 7.5L5.5 11L12 3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </motion.svg>
                )}
              </motion.div>

              <span className="text-sm">{habit.icon}</span>
              <span
                className={`text-sm flex-1 ${
                  completed ? 'text-[#8888A0] line-through' : 'text-[#E8E8F0]'
                }`}
              >
                {habit.name}
              </span>
              <span
                className="text-[10px] px-1.5 py-0.5 rounded-full"
                style={{
                  color: habit.accent_color,
                  backgroundColor: `${habit.accent_color}15`,
                }}
              >
                {habit.category}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
