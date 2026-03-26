'use client';

import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { MealSlot, MealLog, MEAL_SLOT_LABELS } from '@/types';

interface MealSlotCardProps {
  slot: MealSlot;
  meals: MealLog[];
  date: string;
}

const slotIcons: Record<MealSlot, string> = {
  breakfast: '\u2600\uFE0F',
  morning_snack: '\uD83C\uDF4E',
  lunch: '\uD83C\uDF5B',
  evening_snack: '\uD83C\uDF6A',
  dinner: '\uD83C\uDF19',
  late_night: '\u2B50',
};

export default function MealSlotCard({ slot, meals, date }: MealSlotCardProps) {
  const slotMeals = meals.filter((m) => m.meal_slot === slot);
  const totalCalories = slotMeals.reduce((sum, m) => sum + m.calories, 0);
  const totalProtein = slotMeals.reduce((sum, m) => sum + m.protein, 0);
  const isEmpty = slotMeals.length === 0;

  return (
    <Link href={`/meals/add?slot=${slot}&date=${date}`}>
      <motion.div
        whileTap={{ scale: 0.98 }}
        className={`bg-[#12121A] border rounded-2xl p-4 transition-colors ${
          isEmpty
            ? 'border-[#2A2A38] border-dashed'
            : 'border-[#2A2A38]'
        }`}
      >
        {/* Slot header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-base">{slotIcons[slot]}</span>
            <span className="text-sm font-medium text-[#E8E8F0]">
              {MEAL_SLOT_LABELS[slot]}
            </span>
          </div>
          {isEmpty ? (
            <div className="w-6 h-6 rounded-full bg-[#1A1A25] border border-[#2A2A38] flex items-center justify-center">
              <Plus size={14} className="text-[#5A5A72]" />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-[#C5F467]">
                {totalCalories} cal
              </span>
              <span className="text-xs font-mono text-[#47D4FF]">
                {totalProtein}g P
              </span>
            </div>
          )}
        </div>

        {/* Logged items or empty state */}
        {isEmpty ? (
          <p className="text-xs text-[#5A5A72] pl-7">Tap to add</p>
        ) : (
          <div className="space-y-1.5 pl-7">
            {slotMeals.map((meal) => (
              <div
                key={meal.id}
                className="flex items-center justify-between"
              >
                <span className="text-xs text-[#8888A0] truncate flex-1 mr-2">
                  {meal.food_name}
                  {meal.servings !== 1 && (
                    <span className="text-[#5A5A72]">
                      {' '}x{meal.servings}
                    </span>
                  )}
                </span>
                <span className="text-[10px] font-mono text-[#5A5A72] shrink-0">
                  {meal.calories} cal &middot; {meal.protein}g P
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </Link>
  );
}
