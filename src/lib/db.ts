import { supabase } from '@/lib/supabase';

// ============================================================
// Meal Logs
// ============================================================

export async function getMealLogs(userId: string, date: string) {
  try {
    const { data, error } = await supabase
      .from('meal_logs')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .order('created_at', { ascending: true });
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function addMealLog(log: {
  user_id: string;
  food_name: string;
  meal_type: string;
  servings?: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  date: string;
}) {
  try {
    const { data, error } = await supabase
      .from('meal_logs')
      .insert(log)
      .select()
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function deleteMealLog(id: string) {
  try {
    const { data, error } = await supabase
      .from('meal_logs')
      .delete()
      .eq('id', id)
      .select()
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

// ============================================================
// Water Logs
// ============================================================

export async function getWaterLogs(userId: string, date: string) {
  try {
    const { data, error } = await supabase
      .from('water_logs')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .order('created_at', { ascending: true });
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function addWaterLog(log: {
  user_id: string;
  amount_ml: number;
  date: string;
}) {
  try {
    const { data, error } = await supabase
      .from('water_logs')
      .insert(log)
      .select()
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

// ============================================================
// Workout Sessions
// ============================================================

export async function getWorkoutSessions(
  userId: string,
  startDate?: string,
  endDate?: string
) {
  try {
    let query = supabase
      .from('workout_sessions')
      .select('*, exercise_sets(*)')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (startDate) {
      query = query.gte('date', startDate);
    }
    if (endDate) {
      query = query.lte('date', endDate);
    }

    const { data, error } = await query;
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function addWorkoutSession(session: {
  user_id: string;
  name: string;
  type?: string;
  duration_min?: number;
  notes?: string;
  date: string;
}) {
  try {
    const { data, error } = await supabase
      .from('workout_sessions')
      .insert(session)
      .select()
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function addExerciseSets(
  sets: {
    session_id: string;
    exercise_name: string;
    set_number: number;
    reps?: number;
    weight_kg?: number;
    duration_sec?: number;
    rpe?: number;
  }[]
) {
  try {
    const { data, error } = await supabase
      .from('exercise_sets')
      .insert(sets)
      .select();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

// ============================================================
// Habits
// ============================================================

export async function getHabits(userId: string) {
  try {
    const { data, error } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('created_at', { ascending: true });
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function getHabitLogs(
  userId: string,
  startDate: string,
  endDate: string
) {
  try {
    const { data, error } = await supabase
      .from('habit_logs')
      .select('*')
      .eq('user_id', userId)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true });
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function toggleHabitLog(
  habitId: string,
  userId: string,
  date: string,
  completed: boolean
) {
  try {
    const { data, error } = await supabase
      .from('habit_logs')
      .upsert(
        {
          habit_id: habitId,
          user_id: userId,
          date,
          completed,
        },
        { onConflict: 'habit_id,date' }
      )
      .select()
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

// ============================================================
// LeetCode Logs
// ============================================================

export async function getLeetCodeLogs(
  userId: string,
  startDate?: string,
  endDate?: string
) {
  try {
    let query = supabase
      .from('leetcode_logs')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (startDate) {
      query = query.gte('date', startDate);
    }
    if (endDate) {
      query = query.lte('date', endDate);
    }

    const { data, error } = await query;
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function addLeetCodeLog(entry: {
  user_id: string;
  problem_name: string;
  problem_number?: number;
  difficulty?: string;
  category?: string;
  time_min?: number;
  solved?: boolean;
  notes?: string;
  date: string;
}) {
  try {
    const { data, error } = await supabase
      .from('leetcode_logs')
      .insert(entry)
      .select()
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

// ============================================================
// Career Goals
// ============================================================

export async function getCareerGoals(userId: string) {
  try {
    const { data, error } = await supabase
      .from('career_goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function addCareerGoal(goal: {
  user_id: string;
  title: string;
  description?: string;
  category?: string;
  status?: string;
  target_date?: string;
}) {
  try {
    const { data, error } = await supabase
      .from('career_goals')
      .insert(goal)
      .select()
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function updateCareerGoal(
  id: string,
  updates: {
    title?: string;
    description?: string;
    category?: string;
    status?: string;
    target_date?: string;
    completed_at?: string;
  }
) {
  try {
    const { data, error } = await supabase
      .from('career_goals')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

// ============================================================
// Body Logs
// ============================================================

export async function getBodyLogs(userId: string) {
  try {
    const { data, error } = await supabase
      .from('body_logs')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function addBodyLog(log: {
  user_id: string;
  weight_kg?: number;
  body_fat_pct?: number;
  chest_cm?: number;
  waist_cm?: number;
  hips_cm?: number;
  bicep_cm?: number;
  thigh_cm?: number;
  notes?: string;
  date: string;
}) {
  try {
    const { data, error } = await supabase
      .from('body_logs')
      .insert(log)
      .select()
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

// ============================================================
// User Profile
// ============================================================

export async function getUserProfile(userId: string) {
  try {
    const { data, error } = await supabase
      .from('user_profile')
      .select('*')
      .eq('id', userId)
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function updateUserProfile(
  userId: string,
  updates: {
    name?: string;
    age?: number;
    weight_kg?: number;
    height_cm?: number;
    target_calories?: number;
    target_protein?: number;
    target_carbs?: number;
    target_fat?: number;
    target_water_ml?: number;
    xp_total?: number;
    level?: number;
    daily_streak?: number;
    longest_streak?: number;
  }
) {
  try {
    const { data, error } = await supabase
      .from('user_profile')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

// ============================================================
// XP Transactions
// ============================================================

export async function addXPTransaction(tx: {
  user_id: string;
  amount: number;
  source: string;
  description?: string;
}) {
  try {
    const { data, error } = await supabase
      .from('xp_transactions')
      .insert(tx)
      .select()
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function getXPTransactions(userId: string) {
  try {
    const { data, error } = await supabase
      .from('xp_transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

// ============================================================
// Achievements
// ============================================================

export async function getAchievements(userId: string) {
  try {
    const { data, error } = await supabase
      .from('achievements')
      .select('*')
      .eq('user_id', userId)
      .order('unlocked_at', { ascending: false });
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function addAchievement(achievement: {
  user_id: string;
  key: string;
  title: string;
  description?: string;
  icon?: string;
  xp_reward?: number;
}) {
  try {
    const { data, error } = await supabase
      .from('achievements')
      .upsert(achievement, { onConflict: 'user_id,key' })
      .select()
      .single();
    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}
