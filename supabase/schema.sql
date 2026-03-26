-- ============================================================
-- GainTrack – Complete Supabase Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

-- User profile table
CREATE TABLE IF NOT EXISTS user_profile (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  age NUMERIC,
  weight_kg NUMERIC,
  height_cm NUMERIC,
  target_calories INTEGER DEFAULT 2500,
  target_protein INTEGER DEFAULT 135,
  target_carbs INTEGER DEFAULT 320,
  target_fat INTEGER DEFAULT 70,
  target_water_ml INTEGER DEFAULT 3200,
  xp_total INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  daily_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Foods reference table
CREATE TABLE IF NOT EXISTS foods (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profile(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  brand TEXT,
  calories_per_serving NUMERIC NOT NULL DEFAULT 0,
  protein_per_serving NUMERIC NOT NULL DEFAULT 0,
  carbs_per_serving NUMERIC NOT NULL DEFAULT 0,
  fat_per_serving NUMERIC NOT NULL DEFAULT 0,
  serving_size TEXT DEFAULT '100g',
  is_custom BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Meal logs table
CREATE TABLE IF NOT EXISTS meal_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES user_profile(id) ON DELETE CASCADE,
  food_name TEXT NOT NULL,
  meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
  servings NUMERIC NOT NULL DEFAULT 1,
  calories NUMERIC NOT NULL DEFAULT 0,
  protein NUMERIC NOT NULL DEFAULT 0,
  carbs NUMERIC NOT NULL DEFAULT 0,
  fat NUMERIC NOT NULL DEFAULT 0,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Water logs table
CREATE TABLE IF NOT EXISTS water_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES user_profile(id) ON DELETE CASCADE,
  amount_ml INTEGER NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Workout sessions table
CREATE TABLE IF NOT EXISTS workout_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES user_profile(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT DEFAULT 'strength',
  duration_min INTEGER,
  notes TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Exercise sets table
CREATE TABLE IF NOT EXISTS exercise_sets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL,
  set_number INTEGER NOT NULL DEFAULT 1,
  reps INTEGER,
  weight_kg NUMERIC,
  duration_sec INTEGER,
  rpe NUMERIC,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habits table
CREATE TABLE IF NOT EXISTS habits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES user_profile(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT '✅',
  color TEXT DEFAULT '#6366f1',
  frequency TEXT DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekly')),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habit logs table
CREATE TABLE IF NOT EXISTS habit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES user_profile(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (habit_id, date)
);

-- LeetCode logs table
CREATE TABLE IF NOT EXISTS leetcode_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES user_profile(id) ON DELETE CASCADE,
  problem_name TEXT NOT NULL,
  problem_number INTEGER,
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
  category TEXT,
  time_min INTEGER,
  solved BOOLEAN DEFAULT TRUE,
  notes TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Career goals table
CREATE TABLE IF NOT EXISTS career_goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES user_profile(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'general',
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('not_started', 'in_progress', 'completed', 'abandoned')),
  target_date DATE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Body logs table (weight, measurements, etc.)
CREATE TABLE IF NOT EXISTS body_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES user_profile(id) ON DELETE CASCADE,
  weight_kg NUMERIC,
  body_fat_pct NUMERIC,
  chest_cm NUMERIC,
  waist_cm NUMERIC,
  hips_cm NUMERIC,
  bicep_cm NUMERIC,
  thigh_cm NUMERIC,
  notes TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES user_profile(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT '🏆',
  xp_reward INTEGER DEFAULT 0,
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, key)
);

-- XP transactions table
CREATE TABLE IF NOT EXISTS xp_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES user_profile(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  source TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_foods_user_id ON foods(user_id);

CREATE INDEX IF NOT EXISTS idx_meal_logs_user_id ON meal_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_meal_logs_date ON meal_logs(date);
CREATE INDEX IF NOT EXISTS idx_meal_logs_user_date ON meal_logs(user_id, date);

CREATE INDEX IF NOT EXISTS idx_water_logs_user_id ON water_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_water_logs_date ON water_logs(date);
CREATE INDEX IF NOT EXISTS idx_water_logs_user_date ON water_logs(user_id, date);

CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_id ON workout_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_workout_sessions_date ON workout_sessions(date);
CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_date ON workout_sessions(user_id, date);

CREATE INDEX IF NOT EXISTS idx_exercise_sets_session_id ON exercise_sets(session_id);

CREATE INDEX IF NOT EXISTS idx_habits_user_id ON habits(user_id);

CREATE INDEX IF NOT EXISTS idx_habit_logs_user_id ON habit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_habit_logs_date ON habit_logs(date);
CREATE INDEX IF NOT EXISTS idx_habit_logs_user_date ON habit_logs(user_id, date);

CREATE INDEX IF NOT EXISTS idx_leetcode_logs_user_id ON leetcode_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_leetcode_logs_date ON leetcode_logs(date);
CREATE INDEX IF NOT EXISTS idx_leetcode_logs_user_date ON leetcode_logs(user_id, date);

CREATE INDEX IF NOT EXISTS idx_career_goals_user_id ON career_goals(user_id);

CREATE INDEX IF NOT EXISTS idx_body_logs_user_id ON body_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_body_logs_date ON body_logs(date);
CREATE INDEX IF NOT EXISTS idx_body_logs_user_date ON body_logs(user_id, date);

CREATE INDEX IF NOT EXISTS idx_achievements_user_id ON achievements(user_id);

CREATE INDEX IF NOT EXISTS idx_xp_transactions_user_id ON xp_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_xp_transactions_created_at ON xp_transactions(created_at);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE user_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE water_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE leetcode_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE body_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_transactions ENABLE ROW LEVEL SECURITY;

-- user_profile policies
CREATE POLICY "Users can view own profile"
  ON user_profile FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON user_profile FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Users can insert own profile"
  ON user_profile FOR INSERT
  WITH CHECK (id = auth.uid());

-- foods policies
CREATE POLICY "Users can view own foods"
  ON foods FOR SELECT
  USING (user_id = auth.uid() OR user_id IS NULL);

CREATE POLICY "Users can insert own foods"
  ON foods FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own foods"
  ON foods FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own foods"
  ON foods FOR DELETE
  USING (user_id = auth.uid());

-- meal_logs policies
CREATE POLICY "Users can view own meal logs"
  ON meal_logs FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own meal logs"
  ON meal_logs FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own meal logs"
  ON meal_logs FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own meal logs"
  ON meal_logs FOR DELETE
  USING (user_id = auth.uid());

-- water_logs policies
CREATE POLICY "Users can view own water logs"
  ON water_logs FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own water logs"
  ON water_logs FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own water logs"
  ON water_logs FOR DELETE
  USING (user_id = auth.uid());

-- workout_sessions policies
CREATE POLICY "Users can view own workout sessions"
  ON workout_sessions FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own workout sessions"
  ON workout_sessions FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own workout sessions"
  ON workout_sessions FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own workout sessions"
  ON workout_sessions FOR DELETE
  USING (user_id = auth.uid());

-- exercise_sets policies (access via session ownership)
CREATE POLICY "Users can view own exercise sets"
  ON exercise_sets FOR SELECT
  USING (session_id IN (
    SELECT id FROM workout_sessions WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can insert own exercise sets"
  ON exercise_sets FOR INSERT
  WITH CHECK (session_id IN (
    SELECT id FROM workout_sessions WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can update own exercise sets"
  ON exercise_sets FOR UPDATE
  USING (session_id IN (
    SELECT id FROM workout_sessions WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can delete own exercise sets"
  ON exercise_sets FOR DELETE
  USING (session_id IN (
    SELECT id FROM workout_sessions WHERE user_id = auth.uid()
  ));

-- habits policies
CREATE POLICY "Users can view own habits"
  ON habits FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own habits"
  ON habits FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own habits"
  ON habits FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own habits"
  ON habits FOR DELETE
  USING (user_id = auth.uid());

-- habit_logs policies
CREATE POLICY "Users can view own habit logs"
  ON habit_logs FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own habit logs"
  ON habit_logs FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own habit logs"
  ON habit_logs FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own habit logs"
  ON habit_logs FOR DELETE
  USING (user_id = auth.uid());

-- leetcode_logs policies
CREATE POLICY "Users can view own leetcode logs"
  ON leetcode_logs FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own leetcode logs"
  ON leetcode_logs FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own leetcode logs"
  ON leetcode_logs FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own leetcode logs"
  ON leetcode_logs FOR DELETE
  USING (user_id = auth.uid());

-- career_goals policies
CREATE POLICY "Users can view own career goals"
  ON career_goals FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own career goals"
  ON career_goals FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own career goals"
  ON career_goals FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own career goals"
  ON career_goals FOR DELETE
  USING (user_id = auth.uid());

-- body_logs policies
CREATE POLICY "Users can view own body logs"
  ON body_logs FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own body logs"
  ON body_logs FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own body logs"
  ON body_logs FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own body logs"
  ON body_logs FOR DELETE
  USING (user_id = auth.uid());

-- achievements policies
CREATE POLICY "Users can view own achievements"
  ON achievements FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own achievements"
  ON achievements FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- xp_transactions policies
CREATE POLICY "Users can view own xp transactions"
  ON xp_transactions FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own xp transactions"
  ON xp_transactions FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- ============================================================
-- SEED DATA – Default user profile
-- ============================================================

INSERT INTO user_profile (id, name, age, weight_kg, height_cm, target_calories, target_protein, target_carbs, target_fat, target_water_ml)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Default User',
  25,
  75,
  175,
  2500,
  135,
  320,
  70,
  3200
)
ON CONFLICT (id) DO NOTHING;
