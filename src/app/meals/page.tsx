'use client';

import { useState } from 'react';
import { format, addDays, subDays } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Droplets } from 'lucide-react';
import Link from 'next/link';
import { useAppStore } from '@/stores/useAppStore';
import { MEAL_SLOT_LABELS, MealSlot } from '@/types';
import Card from '@/components/ui/Card';
import MealSlotCard from '@/components/meals/MealSlotCard';
import WaterTracker from '@/components/meals/WaterTracker';

const MEAL_SLOTS: MealSlot[] = [
  'breakfast',
  'morning_snack',
  'lunch',
  'evening_snack',
  'dinner',
  'late_night',
];

export default function MealsPage() {
  const { todayData, user, selectedDate, setSelectedDate } = useAppStore();
  const [currentDate, setCurrentDate] = useState(() => new Date(selectedDate));

  const dateStr = format(currentDate, 'yyyy-MM-dd');
  const isToday =
    format(currentDate, 'yyyy-MM-dd') ===
    format(new Date(), 'yyyy-MM-dd');

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate =
      direction === 'prev'
        ? subDays(currentDate, 1)
        : addDays(currentDate, 1);
    setCurrentDate(newDate);
    setSelectedDate(format(newDate, 'yyyy-MM-dd'));
  };

  const { totalCalories, totalProtein, totalCarbs, totalFat, meals } =
    todayData;

  const targetCalories = user?.target_calories ?? 2500;
  const targetProtein = user?.target_protein ?? 150;
  const targetCarbs = user?.target_carbs ?? 300;
  const targetFat = user?.target_fat ?? 70;

  const caloriePercent = Math.min(100, (totalCalories / targetCalories) * 100);

  return (
    <div className="min-h-screen bg-[#0A0A10] pb-28">
      {/* Date Navigation */}
      <div className="sticky top-0 z-30 bg-[#0A0A10]/90 backdrop-blur-md border-b border-[#2A2A38]/50">
        <div className="flex items-center justify-between px-4 py-3 max-w-lg mx-auto">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigateDate('prev')}
            className="p-2 rounded-xl bg-[#1A1A25] border border-[#2A2A38] text-[#8888A0]"
          >
            <ChevronLeft size={20} />
          </motion.button>

          <div className="text-center">
            <p className="text-sm font-semibold text-[#E8E8F0] font-[family-name:var(--font-space-grotesk)]">
              {isToday ? 'Today' : format(currentDate, 'EEEE')}
            </p>
            <p className="text-xs text-[#8888A0]">
              {format(currentDate, 'MMM d, yyyy')}
            </p>
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigateDate('next')}
            className="p-2 rounded-xl bg-[#1A1A25] border border-[#2A2A38] text-[#8888A0]"
          >
            <ChevronRight size={20} />
          </motion.button>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        {/* Total Macros Summary */}
        <Card gradient="linear-gradient(135deg, #C5F467, #47D4FF)">
          <div className="space-y-3">
            {/* Calories */}
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs text-[#8888A0] uppercase tracking-wider">
                  Calories
                </p>
                <p className="text-2xl font-bold text-[#E8E8F0] font-[family-name:var(--font-space-grotesk)]">
                  {totalCalories}
                  <span className="text-sm font-normal text-[#5A5A72] ml-1">
                    / {targetCalories}
                  </span>
                </p>
              </div>
              <span className="text-xs font-mono text-[#C5F467]">
                {Math.round(caloriePercent)}%
              </span>
            </div>

            {/* Calorie progress bar */}
            <div className="h-2.5 rounded-full bg-[#1A1A25] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-[#C5F467]"
                initial={{ width: 0 }}
                animate={{ width: `${caloriePercent}%` }}
                transition={{ type: 'spring', stiffness: 60, damping: 15 }}
              />
            </div>

            {/* Macro bars */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              {/* Protein */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-[#8888A0]">Protein</span>
                  <span className="text-[10px] font-mono text-[#47D4FF]">
                    {totalProtein}g
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#1A1A25] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-[#47D4FF]"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(100, (totalProtein / targetProtein) * 100)}%`,
                    }}
                    transition={{ type: 'spring', stiffness: 60, damping: 15 }}
                  />
                </div>
                <p className="text-[9px] text-[#5A5A72] mt-0.5">
                  / {targetProtein}g
                </p>
              </div>

              {/* Carbs */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-[#8888A0]">Carbs</span>
                  <span className="text-[10px] font-mono text-[#FFD93D]">
                    {totalCarbs}g
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#1A1A25] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-[#FFD93D]"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(100, (totalCarbs / targetCarbs) * 100)}%`,
                    }}
                    transition={{ type: 'spring', stiffness: 60, damping: 15 }}
                  />
                </div>
                <p className="text-[9px] text-[#5A5A72] mt-0.5">
                  / {targetCarbs}g
                </p>
              </div>

              {/* Fat */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-[#8888A0]">Fat</span>
                  <span className="text-[10px] font-mono text-[#FF8C42]">
                    {totalFat}g
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#1A1A25] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-[#FF8C42]"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(100, (totalFat / targetFat) * 100)}%`,
                    }}
                    transition={{ type: 'spring', stiffness: 60, damping: 15 }}
                  />
                </div>
                <p className="text-[9px] text-[#5A5A72] mt-0.5">
                  / {targetFat}g
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Meal Slots */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider px-1">
            Meals
          </h2>
          <AnimatePresence mode="wait">
            <motion.div
              key={dateStr}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-2"
            >
              {MEAL_SLOTS.map((slot) => (
                <MealSlotCard
                  key={slot}
                  slot={slot}
                  meals={meals}
                  date={dateStr}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Water Tracker */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider px-1">
            Hydration
          </h2>
          <WaterTracker />
        </div>
      </div>

      {/* Floating Add Meal Button */}
      <Link href="/meals/add">
        <motion.div
          whileTap={{ scale: 0.9 }}
          className="fixed bottom-24 right-5 z-40 w-14 h-14 rounded-full bg-[#C5F467] flex items-center justify-center shadow-lg shadow-[#C5F467]/20"
        >
          <Plus size={24} className="text-black" />
        </motion.div>
      </Link>
    </div>
  );
}
