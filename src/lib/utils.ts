import { LEVEL_THRESHOLDS, MealSlot } from '@/types';

/**
 * Returns a time-based greeting with the user's name.
 */
export function getGreeting(name: string): string {
  const hour = new Date().getHours();

  if (hour < 5) return `Burning the midnight oil, ${name}?`;
  if (hour < 12) return `Good morning, ${name}!`;
  if (hour < 17) return `Good afternoon, ${name}!`;
  if (hour < 21) return `Good evening, ${name}!`;
  return `Still going strong, ${name}!`;
}

/**
 * Formats a date to a readable string (e.g. "Mar 26, 2026").
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats a number with locale-specific separators.
 */
export function formatNumber(n: number): string {
  return n.toLocaleString('en-IN');
}

/**
 * Calculates the level and title from total XP.
 */
export function calculateLevel(xp: number): { level: number; title: string } {
  let result = { level: 1, title: 'Beginner' };

  for (const threshold of LEVEL_THRESHOLDS) {
    if (xp >= threshold.xp) {
      result = { level: threshold.level, title: threshold.title };
    } else {
      break;
    }
  }

  return result;
}

/**
 * Returns the XP needed to reach the next level.
 */
export function getXPForNextLevel(xp: number): number {
  const currentLevel = calculateLevel(xp);

  const nextThreshold = LEVEL_THRESHOLDS.find(
    (t) => t.level === currentLevel.level + 1
  );

  if (!nextThreshold) {
    // Already at max level
    return 0;
  }

  return nextThreshold.xp - xp;
}

/**
 * Returns the appropriate MealSlot based on the current hour.
 */
export function getMealSlotForTime(date: Date): MealSlot {
  const hour = date.getHours();

  if (hour >= 6 && hour < 10) return 'breakfast';
  if (hour >= 10 && hour < 12) return 'morning_snack';
  if (hour >= 12 && hour < 15) return 'lunch';
  if (hour >= 15 && hour < 18) return 'evening_snack';
  if (hour >= 18 && hour < 21) return 'dinner';
  return 'late_night';
}

/**
 * Calculates estimated 1-rep max using the Epley formula.
 * 1RM = weight * (1 + reps / 30)
 */
export function calculateEstimated1RM(weight: number, reps: number): number {
  if (reps <= 0 || weight <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30));
}

/**
 * Returns a motivational message based on the day index (rotating through ~30 messages).
 */
export function getMotivationalMessage(dayIndex: number): string {
  const messages = [
    "Consistency beats intensity. Keep showing up.",
    "You don't have to be extreme, just consistent.",
    "The body achieves what the mind believes.",
    "Small daily improvements lead to staggering long-term results.",
    "Discipline is choosing between what you want now and what you want most.",
    "Every rep counts. Every meal matters.",
    "You're one workout away from a good mood.",
    "Success is the sum of small efforts repeated daily.",
    "Don't wish for it. Work for it.",
    "Your only limit is you.",
    "Push yourself because no one else is going to do it for you.",
    "The pain you feel today will be the strength you feel tomorrow.",
    "It never gets easier. You just get stronger.",
    "Train insane or remain the same.",
    "The hardest lift is lifting yourself off the couch.",
    "Strive for progress, not perfection.",
    "What seems impossible today will one day become your warm-up.",
    "Fall in love with the process and the results will come.",
    "Be stronger than your strongest excuse.",
    "Winners train. Losers complain.",
    "The only bad workout is the one that didn't happen.",
    "Eat clean, train dirty.",
    "Rome wasn't built in a day, but they worked on it every day.",
    "Your future self will thank you.",
    "No shortcuts. Just hard work.",
    "Sweat is just fat crying.",
    "If it doesn't challenge you, it won't change you.",
    "Today's effort is tomorrow's result.",
    "Be patient. Be persistent. The results will follow.",
    "You're building a better version of yourself, one day at a time.",
  ];

  return messages[dayIndex % messages.length];
}
