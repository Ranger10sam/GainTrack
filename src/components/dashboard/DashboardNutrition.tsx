'use client';

import { useAppStore } from '@/stores/useAppStore';
import ProgressBar from '@/components/ui/ProgressBar';

const DEFAULT_TARGETS = {
  calories: 2500,
  protein: 135,
  carbs: 320,
  fat: 70,
  water: 3200,
};

export default function DashboardNutrition() {
  const todayData = useAppStore((s) => s.todayData);
  const user = useAppStore((s) => s.user);

  const targets = {
    calories: user?.target_calories ?? DEFAULT_TARGETS.calories,
    protein: user?.target_protein ?? DEFAULT_TARGETS.protein,
    carbs: user?.target_carbs ?? DEFAULT_TARGETS.carbs,
    fat: user?.target_fat ?? DEFAULT_TARGETS.fat,
    water: user?.target_water_ml ?? DEFAULT_TARGETS.water,
  };

  const macros = [
    {
      label: 'Calories',
      current: todayData.totalCalories,
      target: targets.calories,
      unit: 'kcal',
      color: 'bg-accent-nutrition',
    },
    {
      label: 'Protein',
      current: todayData.totalProtein,
      target: targets.protein,
      unit: 'g',
      color: 'bg-accent-gym',
    },
    {
      label: 'Carbs',
      current: todayData.totalCarbs,
      target: targets.carbs,
      unit: 'g',
      color: 'bg-accent-career',
    },
    {
      label: 'Fat',
      current: todayData.totalFat,
      target: targets.fat,
      unit: 'g',
      color: 'bg-accent-habits',
    },
    {
      label: 'Water',
      current: todayData.totalWaterMl,
      target: targets.water,
      unit: 'ml',
      color: 'bg-accent-water',
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider">
        Nutrition
      </h2>
      <div className="space-y-3">
        {macros.map((macro) => (
          <ProgressBar
            key={macro.label}
            label={macro.label}
            value={(macro.current / macro.target) * 100}
            current={`${Math.round(macro.current)}${macro.unit}`}
            target={`${macro.target}${macro.unit}`}
            color={macro.color}
          />
        ))}
      </div>
    </div>
  );
}
