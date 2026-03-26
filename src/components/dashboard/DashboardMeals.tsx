'use client';

import Link from 'next/link';
import { Check, Circle, Plus } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { MealSlot, MEAL_SLOT_LABELS } from '@/types';

const MEAL_SLOTS: MealSlot[] = [
  'breakfast',
  'morning_snack',
  'lunch',
  'evening_snack',
  'dinner',
  'late_night',
];

export default function DashboardMeals() {
  const meals = useAppStore((s) => s.todayData.meals);

  function getMealForSlot(slot: MealSlot) {
    return meals.find((m) => m.meal_slot === slot);
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider">
        Meals Today
      </h2>

      <div className="space-y-2">
        {MEAL_SLOTS.map((slot) => {
          const meal = getMealForSlot(slot);
          return (
            <div
              key={slot}
              className="flex items-center gap-3 py-2 px-3 rounded-xl bg-[#12121A] border border-[#2A2A38]"
            >
              {meal ? (
                <div className="w-6 h-6 rounded-full bg-accent-nutrition/20 flex items-center justify-center flex-shrink-0">
                  <Check size={14} className="text-accent-nutrition" />
                </div>
              ) : (
                <div className="w-6 h-6 rounded-full border border-[#2A2A38] flex items-center justify-center flex-shrink-0">
                  <Circle size={14} className="text-[#55556A]" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#E8E8F0] truncate">
                  {meal ? meal.food_name : MEAL_SLOT_LABELS[slot]}
                </p>
                {meal ? (
                  <p className="text-xs text-[#8888A0]">
                    {Math.round(meal.protein)}g protein &bull; {Math.round(meal.calories)} kcal
                  </p>
                ) : (
                  <p className="text-xs text-[#55556A]">Not yet logged</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Link
        href="/meals/add"
        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-accent-nutrition/10 border border-accent-nutrition/20 text-accent-nutrition text-sm font-medium hover:bg-accent-nutrition/20 transition-colors"
      >
        <Plus size={16} />
        Log Meal
      </Link>
    </div>
  );
}
