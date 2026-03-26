'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, TrendingUp, Flame, Zap, Trophy } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { getGreeting, getMotivationalMessage, formatDate } from '@/lib/utils';
import Card from '@/components/ui/Card';
import XPBar from '@/components/gamification/XPBar';
import StreakCounter from '@/components/gamification/StreakCounter';
import DashboardNutrition from '@/components/dashboard/DashboardNutrition';
import DashboardMeals from '@/components/dashboard/DashboardMeals';
import DashboardHabits from '@/components/dashboard/DashboardHabits';
import DashboardWeekly from '@/components/dashboard/DashboardWeekly';
import ProteinGapAlert from '@/components/dashboard/ProteinGapAlert';
import QuickActions from '@/components/dashboard/QuickActions';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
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

export default function DashboardPage() {
  const user = useAppStore((s) => s.user);
  const [dayIndex, setDayIndex] = useState(0);

  useEffect(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    setDayIndex(Math.floor(diff / oneDay));
  }, []);

  const userName = user?.name ?? 'Champ';
  const greeting = getGreeting(userName);
  const motivationalMessage = getMotivationalMessage(dayIndex);
  const todayFormatted = formatDate(new Date());

  const streak = user?.daily_streak ?? 0;
  const xpTotal = user?.xp_total ?? 0;
  const level = user?.level ?? 1;

  return (
    <motion.div
      className="px-4 pt-6 space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)] text-[#E8E8F0]">
              {greeting}
            </h1>
            <div className="flex items-center gap-1.5 mt-1">
              <Calendar size={13} className="text-[#55556A]" />
              <span className="text-xs text-[#55556A]">{todayFormatted}</span>
            </div>
          </div>
        </div>
        <p className="text-sm text-[#8888A0] mt-2 italic">
          &ldquo;{motivationalMessage}&rdquo;
        </p>
      </motion.div>

      {/* Stat Cards Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-3 gap-3">
        <Card>
          <div className="flex flex-col items-center text-center">
            <Flame size={20} className="text-[#FFD700] mb-1" />
            <span className="text-lg font-bold font-mono text-[#E8E8F0]">
              {streak}
            </span>
            <span className="text-[10px] text-[#8888A0]">Day Streak</span>
          </div>
        </Card>

        <Card>
          <div className="flex flex-col items-center text-center">
            <Zap size={20} className="text-accent-nutrition mb-1" />
            <span className="text-lg font-bold font-mono text-[#E8E8F0]">
              {xpTotal.toLocaleString()}
            </span>
            <span className="text-[10px] text-[#8888A0]">XP Points</span>
          </div>
        </Card>

        <Card>
          <div className="flex flex-col items-center text-center">
            <Trophy size={20} className="text-accent-habits mb-1" />
            <span className="text-lg font-bold font-mono text-[#E8E8F0]">
              {level}
            </span>
            <span className="text-[10px] text-[#8888A0]">Level</span>
          </div>
        </Card>
      </motion.div>

      {/* XP Bar */}
      <motion.div variants={itemVariants}>
        <XPBar xp={xpTotal} level={level} />
      </motion.div>

      {/* Protein Gap Alert */}
      <motion.div variants={itemVariants}>
        <ProteinGapAlert />
      </motion.div>

      {/* Nutrition */}
      <motion.div variants={itemVariants}>
        <Card>
          <DashboardNutrition />
        </Card>
      </motion.div>

      {/* Meals */}
      <motion.div variants={itemVariants}>
        <Card>
          <DashboardMeals />
        </Card>
      </motion.div>

      {/* Habits */}
      <motion.div variants={itemVariants}>
        <Card>
          <DashboardHabits />
        </Card>
      </motion.div>

      {/* Weekly Overview */}
      <motion.div variants={itemVariants}>
        <Card>
          <DashboardWeekly />
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants} className="pb-4">
        <QuickActions />
      </motion.div>
    </motion.div>
  );
}
