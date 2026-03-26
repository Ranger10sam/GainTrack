import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserProfile, MealLog, WaterLog, HabitLog, Achievement, XPTransaction } from '@/types';
import { LEVEL_THRESHOLDS } from '@/types';

interface DailyData {
  meals: MealLog[];
  waterLogs: WaterLog[];
  habitLogs: HabitLog[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalWaterMl: number;
}

interface AppState {
  // User
  user: UserProfile | null;
  isOnboarded: boolean;

  // Today's data cache
  todayData: DailyData;
  selectedDate: string; // ISO date string

  // Achievements
  achievements: Achievement[];

  // XP
  xpTransactions: XPTransaction[];

  // Actions
  setUser: (user: UserProfile) => void;
  setOnboarded: (value: boolean) => void;
  setSelectedDate: (date: string) => void;
  addMealLog: (meal: MealLog) => void;
  removeMealLog: (id: string) => void;
  addWaterLog: (log: WaterLog) => void;
  toggleHabitLog: (habitId: string, date: string, completed: boolean) => void;
  addXP: (amount: number, reason: string) => void;
  addAchievement: (badgeId: string) => void;
  updateTodayData: (data: Partial<DailyData>) => void;
  resetTodayData: () => void;
}

const emptyDailyData: DailyData = {
  meals: [],
  waterLogs: [],
  habitLogs: [],
  totalCalories: 0,
  totalProtein: 0,
  totalCarbs: 0,
  totalFat: 0,
  totalWaterMl: 0,
};

function calculateLevel(xpTotal: number): number {
  let level = 1;
  for (const threshold of LEVEL_THRESHOLDS) {
    if (xpTotal >= threshold.xp) {
      level = threshold.level;
    } else {
      break;
    }
  }
  return level;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isOnboarded: false,
      todayData: { ...emptyDailyData },
      selectedDate: new Date().toISOString().split('T')[0],
      achievements: [],
      xpTransactions: [],

      // Actions
      setUser: (user) => set({ user }),

      setOnboarded: (value) => set({ isOnboarded: value }),

      setSelectedDate: (date) => set({ selectedDate: date }),

      addMealLog: (meal) =>
        set((state) => {
          const meals = [...state.todayData.meals, meal];
          return {
            todayData: {
              ...state.todayData,
              meals,
              totalCalories: state.todayData.totalCalories + meal.calories,
              totalProtein: state.todayData.totalProtein + meal.protein,
              totalCarbs: state.todayData.totalCarbs + meal.carbs,
              totalFat: state.todayData.totalFat + meal.fat,
            },
          };
        }),

      removeMealLog: (id) =>
        set((state) => {
          const mealToRemove = state.todayData.meals.find((m) => m.id === id);
          if (!mealToRemove) return state;
          const meals = state.todayData.meals.filter((m) => m.id !== id);
          return {
            todayData: {
              ...state.todayData,
              meals,
              totalCalories: state.todayData.totalCalories - mealToRemove.calories,
              totalProtein: state.todayData.totalProtein - mealToRemove.protein,
              totalCarbs: state.todayData.totalCarbs - mealToRemove.carbs,
              totalFat: state.todayData.totalFat - mealToRemove.fat,
            },
          };
        }),

      addWaterLog: (log) =>
        set((state) => ({
          todayData: {
            ...state.todayData,
            waterLogs: [...state.todayData.waterLogs, log],
            totalWaterMl: state.todayData.totalWaterMl + log.amount_ml,
          },
        })),

      toggleHabitLog: (habitId, date, completed) =>
        set((state) => {
          const existingIndex = state.todayData.habitLogs.findIndex(
            (h) => h.habit_id === habitId && h.date === date
          );
          let habitLogs: HabitLog[];
          if (existingIndex >= 0) {
            habitLogs = state.todayData.habitLogs.map((h, i) =>
              i === existingIndex ? { ...h, completed } : h
            );
          } else {
            const newLog: HabitLog = {
              id: crypto.randomUUID(),
              habit_id: habitId,
              user_id: state.user?.id ?? '',
              date,
              completed,
            };
            habitLogs = [...state.todayData.habitLogs, newLog];
          }
          return {
            todayData: {
              ...state.todayData,
              habitLogs,
            },
          };
        }),

      addXP: (amount, reason) =>
        set((state) => {
          const transaction: XPTransaction = {
            id: crypto.randomUUID(),
            user_id: state.user?.id ?? '',
            amount,
            reason,
            date: state.selectedDate,
            created_at: new Date().toISOString(),
          };
          const newXpTotal = (state.user?.xp_total ?? 0) + amount;
          const newLevel = calculateLevel(newXpTotal);
          return {
            xpTransactions: [...state.xpTransactions, transaction],
            user: state.user
              ? { ...state.user, xp_total: newXpTotal, level: newLevel }
              : null,
          };
        }),

      addAchievement: (badgeId) =>
        set((state) => {
          if (state.achievements.some((a) => a.badge_id === badgeId)) {
            return state;
          }
          const achievement: Achievement = {
            id: crypto.randomUUID(),
            user_id: state.user?.id ?? '',
            badge_id: badgeId,
            unlocked_at: new Date().toISOString(),
          };
          return {
            achievements: [...state.achievements, achievement],
          };
        }),

      updateTodayData: (data) =>
        set((state) => ({
          todayData: { ...state.todayData, ...data },
        })),

      resetTodayData: () =>
        set({ todayData: { ...emptyDailyData } }),
    }),
    {
      name: 'gaintrack-app-store',
    }
  )
);
