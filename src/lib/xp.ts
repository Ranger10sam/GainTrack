// XP reward constants
export const XP_MEAL_LOG = 10;
export const XP_PROTEIN_TARGET_MEAL = 15;
export const XP_GYM_SESSION = 25;
export const XP_ALL_NUTRITION = 50;
export const XP_HABIT = 10;
export const XP_PERFECT_DAY = 100;
export const XP_LEETCODE = 20;
export const XP_LEETCODE_HARD = 50;
export const XP_WATER_500ML = 5;

export interface XPReward {
  amount: number;
  reason: string;
}

/**
 * Calculate XP earned from logging a meal.
 */
export function xpForMealLog(): XPReward {
  return { amount: XP_MEAL_LOG, reason: 'Logged a meal' };
}

/**
 * Calculate XP earned from hitting protein target for a meal slot.
 */
export function xpForProteinTarget(): XPReward {
  return { amount: XP_PROTEIN_TARGET_MEAL, reason: 'Hit protein target for meal' };
}

/**
 * Calculate XP earned from completing a gym session.
 */
export function xpForGymSession(): XPReward {
  return { amount: XP_GYM_SESSION, reason: 'Completed gym session' };
}

/**
 * Calculate XP earned from hitting all nutrition targets (calories, protein, carbs, fat).
 */
export function xpForAllNutrition(): XPReward {
  return { amount: XP_ALL_NUTRITION, reason: 'Hit all nutrition targets' };
}

/**
 * Calculate XP earned from completing a habit.
 */
export function xpForHabit(habitName: string): XPReward {
  return { amount: XP_HABIT, reason: `Completed habit: ${habitName}` };
}

/**
 * Calculate XP earned for a perfect day (all targets met, all habits done).
 */
export function xpForPerfectDay(): XPReward {
  return { amount: XP_PERFECT_DAY, reason: 'Perfect day! All targets and habits completed' };
}

/**
 * Calculate XP earned from solving a LeetCode problem.
 */
export function xpForLeetCode(difficulty: 'Easy' | 'Medium' | 'Hard'): XPReward {
  if (difficulty === 'Hard') {
    return { amount: XP_LEETCODE_HARD, reason: 'Solved a Hard LeetCode problem' };
  }
  return { amount: XP_LEETCODE, reason: `Solved a ${difficulty} LeetCode problem` };
}

/**
 * Calculate XP earned from logging water (per 500ml).
 */
export function xpForWater(): XPReward {
  return { amount: XP_WATER_500ML, reason: 'Logged 500ml water' };
}

/**
 * Summarize total XP from an array of rewards.
 */
export function sumXP(rewards: XPReward[]): number {
  return rewards.reduce((total, r) => total + r.amount, 0);
}
