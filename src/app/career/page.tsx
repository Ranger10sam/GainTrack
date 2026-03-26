'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Code2, Brain, Target, Plus, Trophy, Flame, Clock } from 'lucide-react';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import LeetCodeHeatmap from '@/components/career/LeetCodeHeatmap';
import type { LeetCodeEntry } from '@/components/career/LeetCodeHeatmap';
import LeetCodeList from '@/components/career/LeetCodeList';
import KanbanPreview from '@/components/career/KanbanPreview';
import type { CareerGoal } from '@/components/career/KanbanPreview';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 15 },
  },
};

function calculateStreak(entries: LeetCodeEntry[]): number {
  if (entries.length === 0) return 0;

  const dates = [...new Set(entries.map((e) => e.date.split('T')[0]))].sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  // Streak must include today or yesterday
  if (dates[0] !== today && dates[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1]);
    const curr = new Date(dates[i]);
    const diffDays = (prev.getTime() - curr.getTime()) / 86400000;
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

function getWeeklyHours(entries: LeetCodeEntry[]): number {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const weekEntries = entries.filter(
    (e) => new Date(e.date) >= oneWeekAgo
  );

  const totalMinutes = weekEntries.reduce((sum, e) => sum + e.timeTaken, 0);
  return Math.round((totalMinutes / 60) * 10) / 10;
}

export default function CareerPage() {
  const [entries, setEntries] = useState<LeetCodeEntry[]>([]);
  const [goals, setGoals] = useState<CareerGoal[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('leetcode-entries');
    if (stored) {
      try {
        setEntries(JSON.parse(stored));
      } catch {
        // ignore
      }
    }

    const storedGoals = localStorage.getItem('career-goals');
    if (storedGoals) {
      try {
        setGoals(JSON.parse(storedGoals));
      } catch {
        // ignore
      }
    }
  }, []);

  const totalSolved = entries.length;
  const streak = calculateStreak(entries);
  const weeklyHours = getWeeklyHours(entries);

  return (
    <motion.div
      className="min-h-screen bg-[#0A0A0F] text-white pb-24 px-4 pt-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Code2 className="w-6 h-6 text-[#6BC5FF]" />
          <h1 className="text-2xl font-bold">Career & Growth</h1>
        </div>
        <Link
          href="/career/leetcode/add"
          className="flex items-center gap-1.5 bg-[#6BC5FF] text-black text-sm font-semibold px-3 py-2 rounded-xl hover:bg-[#8AD3FF] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Log Problem
        </Link>
      </motion.div>

      {/* Stats Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-3 gap-3 mb-6">
        <Card gradient="linear-gradient(135deg, #6BC5FF22, transparent)">
          <div className="text-center">
            <Brain className="w-5 h-5 text-[#6BC5FF] mx-auto mb-1" />
            <p className="text-xl font-bold">{totalSolved}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Problems Solved</p>
          </div>
        </Card>

        <Card gradient="linear-gradient(135deg, #FF6B6B22, transparent)">
          <div className="text-center">
            <Flame className="w-5 h-5 text-orange-400 mx-auto mb-1" />
            <p className="text-xl font-bold">{streak}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Day Streak</p>
          </div>
        </Card>

        <Card gradient="linear-gradient(135deg, #A78BFA22, transparent)">
          <div className="text-center">
            <Clock className="w-5 h-5 text-purple-400 mx-auto mb-1" />
            <p className="text-xl font-bold">{weeklyHours}h</p>
            <p className="text-[10px] text-gray-400 mt-0.5">This Week</p>
          </div>
        </Card>
      </motion.div>

      {/* Heatmap */}
      <motion.div variants={itemVariants}>
        <Card className="mb-6">
          <h2 className="text-sm font-semibold text-gray-300 mb-3">
            Contribution Heatmap
          </h2>
          <LeetCodeHeatmap entries={entries} />
        </Card>
      </motion.div>

      {/* Recent Problems */}
      <motion.div variants={itemVariants}>
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-300">
              Recent Problems
            </h2>
            <Trophy className="w-4 h-4 text-yellow-400" />
          </div>
          <LeetCodeList entries={entries} limit={5} />
        </Card>
      </motion.div>

      {/* Career Goals Preview */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-[#6BC5FF]" />
              Career Goals
            </h2>
          </div>
          <KanbanPreview goals={goals} />
        </Card>
      </motion.div>
    </motion.div>
  );
}
