export interface UserProfile {
  id: string;
  name: string;
  age: number;
  weight_kg: number;
  height_cm: number;
  target_calories: number;
  target_protein: number;
  target_carbs: number;
  target_fat: number;
  target_water_ml: number;
  xp_total: number;
  level: number;
  daily_streak: number;
  longest_streak: number;
  created_at: string;
}

export interface FoodItem {
  id: string;
  name: string;
  name_bengali?: string;
  category: 'protein' | 'carb' | 'fat' | 'meal' | 'snack' | 'drink' | 'supplement';
  serving_size: number;
  serving_unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  is_frequent: boolean;
  is_combo: boolean;
  tags: string[];
  cost_inr?: number;
}

export interface MealLog {
  id: string;
  user_id: string;
  date: string;
  meal_slot: 'breakfast' | 'morning_snack' | 'lunch' | 'evening_snack' | 'dinner' | 'late_night';
  food_id?: string;
  food_name: string;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  logged_at: string;
}

export interface WaterLog {
  id: string;
  user_id: string;
  date: string;
  amount_ml: number;
  logged_at: string;
}

export interface WorkoutSession {
  id: string;
  user_id: string;
  date: string;
  template: 'upper_a' | 'lower_a' | 'upper_b' | 'lower_b' | 'custom' | 'rest';
  duration_minutes: number;
  notes?: string;
  started_at: string;
  ended_at?: string;
  sets?: ExerciseSet[];
}

export interface ExerciseSet {
  id: string;
  session_id: string;
  exercise_name: string;
  set_number: number;
  weight_kg: number;
  reps: number;
  rpe?: number;
  is_pr: boolean;
}

export interface ExerciseTemplate {
  name: string;
  sets: number;
  reps: string; // "6-8" or "10-15"
  rpe: string; // "7-8" or "8-9"
  restSeconds: number;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  label: string; // "Upper A (Strength Focus)"
  exercises: ExerciseTemplate[];
}

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  category: 'fitness' | 'career' | 'lifestyle';
  icon: string;
  accent_color: string;
  is_active: boolean;
  created_at: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  date: string;
  completed: boolean;
  value?: number;
}

export interface LeetCodeEntry {
  id: string;
  user_id: string;
  date: string;
  problem_name: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  solved: boolean;
  time_minutes: number;
  notes?: string;
}

export interface CareerGoal {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'done';
  target_date?: string;
  completed_at?: string;
  created_at: string;
}

export interface BodyLog {
  id: string;
  user_id: string;
  date: string;
  weight_kg?: number;
  chest_cm?: number;
  waist_cm?: number;
  arm_cm?: number;
  shoulder_cm?: number;
  notes?: string;
}

export interface Achievement {
  id: string;
  user_id: string;
  badge_id: string;
  unlocked_at: string;
}

export interface XPTransaction {
  id: string;
  user_id: string;
  amount: number;
  reason: string;
  date: string;
  created_at: string;
}

export type MealSlot = 'breakfast' | 'morning_snack' | 'lunch' | 'evening_snack' | 'dinner' | 'late_night';

export const MEAL_SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  morning_snack: 'Morning Snack',
  lunch: 'Lunch',
  evening_snack: 'Evening Snack',
  dinner: 'Dinner',
  late_night: 'Late Night',
};

export const LEVEL_THRESHOLDS = [
  { level: 1, xp: 0, title: 'Beginner' },
  { level: 2, xp: 500, title: 'Getting Consistent' },
  { level: 3, xp: 1500, title: 'Building Momentum' },
  { level: 4, xp: 3000, title: 'Habit Former' },
  { level: 5, xp: 5000, title: 'Discipline Machine' },
  { level: 6, xp: 8000, title: 'Iron Will' },
  { level: 7, xp: 12000, title: 'Beast Mode' },
  { level: 8, xp: 18000, title: 'Elite' },
  { level: 9, xp: 25000, title: 'Unstoppable' },
  { level: 10, xp: 35000, title: 'Legendary' },
] as const;

export const BADGES = [
  { id: 'first_log', name: 'First Log', icon: '🥇', description: 'Log your first meal' },
  { id: 'on_fire', name: 'On Fire', icon: '🔥', description: '7-day streak' },
  { id: 'protein_machine', name: 'Protein Machine', icon: '⚡', description: 'Hit protein target 14 days in a row' },
  { id: 'iron_regular', name: 'Iron Regular', icon: '🏋️', description: 'Complete 20 gym sessions' },
  { id: 'hydrated', name: 'Hydrated', icon: '💧', description: 'Hit water target 7 days straight' },
  { id: 'problem_solver', name: 'Problem Solver', icon: '🧠', description: 'Solve 50 LeetCode problems' },
  { id: 'rockstar', name: 'Rockstar', icon: '🎸', description: '30 days of guitar practice logged' },
  { id: 'perfect_month', name: 'Perfect Month', icon: '👑', description: '25+ perfect days in a month' },
  { id: 'centurion', name: 'Centurion', icon: '💯', description: '100-day daily streak' },
  { id: 'dragon', name: 'Dragon', icon: '🐉', description: 'Reach Level 10' },
] as const;
