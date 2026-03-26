'use client';

import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import type { Habit } from '@/types';

interface HabitRowProps {
  habit: Habit;
  isCompleted: boolean;
  onToggle: () => void;
  streak: number;
}

export default function HabitRow({ habit, isCompleted, onToggle, streak }: HabitRowProps) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-3 w-full py-2.5 px-3 rounded-xl bg-[#12121A] border border-[#2A2A38] text-left transition-colors hover:bg-[#1A1A25]"
    >
      {/* Animated checkbox */}
      <motion.div
        className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 border transition-colors ${
          isCompleted
            ? 'bg-accent-nutrition/20 border-accent-nutrition/40'
            : 'border-[#2A2A38]'
        }`}
        animate={isCompleted ? { scale: [1, 1.15, 1] } : { scale: 1 }}
        transition={{ duration: 0.25 }}
      >
        {isCompleted && (
          <motion.svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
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

      {/* Habit icon */}
      <span className="text-sm">{habit.icon}</span>

      {/* Category color dot */}
      <span
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ backgroundColor: habit.accent_color }}
      />

      {/* Habit name */}
      <span
        className={`text-sm flex-1 ${
          isCompleted ? 'text-[#8888A0] line-through' : 'text-[#E8E8F0]'
        }`}
      >
        {habit.name}
      </span>

      {/* Streak counter */}
      {streak > 0 && (
        <div className="flex items-center gap-1 text-[#FFD700]">
          <Flame size={12} />
          <span className="text-xs font-mono">{streak}</span>
        </div>
      )}
    </button>
  );
}
