'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Save,
  Download,
  Trash2,
  Bell,
  BellOff,
  ChevronRight,
  Shield,
  Target,
  Trophy,
  Flame,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { BADGES, LEVEL_THRESHOLDS } from '@/types';
import { calculateLevel, getXPForNextLevel, formatNumber } from '@/lib/utils';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import XPBar from '@/components/gamification/XPBar';

// ─── Constants ──────────────────────────────────────────────────────────────────

const USER_STORAGE_KEY = 'gaintrack-app-store';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

// ─── Types ──────────────────────────────────────────────────────────────────────

interface ProfileForm {
  name: string;
  age: number;
  weight_kg: number;
  height_cm: number;
}

interface TargetsForm {
  target_calories: number;
  target_protein: number;
  target_carbs: number;
  target_fat: number;
  target_water_ml: number;
}

// ─── Component ──────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { user, setUser, achievements } = useAppStore();

  // Profile editing
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState<ProfileForm>({
    name: 'Samprit',
    age: 24.5,
    weight_kg: 64,
    height_cm: 0,
  });

  // Targets editing
  const [editingTargets, setEditingTargets] = useState(false);
  const [targetsForm, setTargetsForm] = useState<TargetsForm>({
    target_calories: 2500,
    target_protein: 135,
    target_carbs: 320,
    target_fat: 70,
    target_water_ml: 3200,
  });

  // Notification settings
  const [notifMealReminder, setNotifMealReminder] = useState(true);
  const [notifWorkout, setNotifWorkout] = useState(true);
  const [notifHabit, setNotifHabit] = useState(true);
  const [notifStreak, setNotifStreak] = useState(true);

  // Reset confirmation
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Load user data
  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name,
        age: user.age,
        weight_kg: user.weight_kg,
        height_cm: user.height_cm,
      });
      setTargetsForm({
        target_calories: user.target_calories,
        target_protein: user.target_protein,
        target_carbs: user.target_carbs,
        target_fat: user.target_fat,
        target_water_ml: user.target_water_ml,
      });
    }

    // Load notification settings
    const saved = localStorage.getItem('gaintrack-notifications');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setNotifMealReminder(parsed.mealReminder ?? true);
        setNotifWorkout(parsed.workout ?? true);
        setNotifHabit(parsed.habit ?? true);
        setNotifStreak(parsed.streak ?? true);
      } catch {
        // ignore
      }
    }
  }, [user]);

  // Save notification settings
  const saveNotifSettings = useCallback(() => {
    localStorage.setItem(
      'gaintrack-notifications',
      JSON.stringify({
        mealReminder: notifMealReminder,
        workout: notifWorkout,
        habit: notifHabit,
        streak: notifStreak,
      })
    );
  }, [notifMealReminder, notifWorkout, notifHabit, notifStreak]);

  useEffect(() => {
    saveNotifSettings();
  }, [saveNotifSettings]);

  // Save profile
  const handleSaveProfile = () => {
    if (user) {
      setUser({ ...user, ...profileForm });
    }
    setEditingProfile(false);
  };

  // Save targets
  const handleSaveTargets = () => {
    if (user) {
      setUser({ ...user, ...targetsForm });
    }
    setEditingTargets(false);
  };

  // Export data
  const handleExportData = () => {
    const allData: Record<string, string | null> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('gaintrack')) {
        allData[key] = localStorage.getItem(key);
      }
    }
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gaintrack-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Reset data
  const handleResetData = () => {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('gaintrack')) {
        keys.push(key);
      }
    }
    keys.forEach((key) => localStorage.removeItem(key));
    window.location.href = '/onboarding';
  };

  // Derived values
  const xpTotal = user?.xp_total ?? 0;
  const level = user?.level ?? 1;
  const dailyStreak = user?.daily_streak ?? 0;
  const longestStreak = user?.longest_streak ?? 0;
  const { title: levelTitle } = calculateLevel(xpTotal);
  const unlockedBadgeIds = achievements.map((a) => a.badge_id);

  return (
    <motion.div
      className="px-4 pt-6 pb-8 space-y-5"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)]">Profile</h1>
        <p className="text-sm text-[#8888A0] mt-1">Manage your settings and data</p>
      </motion.div>

      {/* ─── XP & Level ───────────────────────────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card gradient="linear-gradient(135deg, #FFD700 0%, #FFA500 100%)">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FFA500] flex items-center justify-center">
              <span className="text-2xl font-bold text-black font-mono">{level}</span>
            </div>
            <div>
              <p className="font-semibold font-[family-name:var(--font-space-grotesk)] text-lg">
                {levelTitle}
              </p>
              <p className="text-xs text-[#8888A0]">{formatNumber(xpTotal)} total XP</p>
            </div>
          </div>
          <XPBar xp={xpTotal} level={level} />
        </Card>
      </motion.div>

      {/* ─── Streak Records ──────────────────────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Flame size={18} className="text-[#FF6B00]" />
            <h2 className="font-semibold font-[family-name:var(--font-space-grotesk)]">Streaks</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#1A1A25] rounded-xl p-3 text-center">
              <p className="text-2xl font-bold font-mono text-[#FFD700]">{dailyStreak}</p>
              <p className="text-xs text-[#8888A0] mt-1">Current Streak</p>
            </div>
            <div className="bg-[#1A1A25] rounded-xl p-3 text-center">
              <p className="text-2xl font-bold font-mono text-[#FF6B00]">{longestStreak}</p>
              <p className="text-xs text-[#8888A0] mt-1">Longest Streak</p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ─── User Info ────────────────────────────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <User size={18} className="text-[#C5F467]" />
              <h2 className="font-semibold font-[family-name:var(--font-space-grotesk)]">
                User Info
              </h2>
            </div>
            {!editingProfile ? (
              <button
                onClick={() => setEditingProfile(true)}
                className="text-[#C5F467] text-sm flex items-center gap-1"
              >
                <Pencil size={14} /> Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleSaveProfile}
                  className="text-[#C5F467] text-sm flex items-center gap-1"
                >
                  <Check size={14} /> Save
                </button>
                <button
                  onClick={() => setEditingProfile(false)}
                  className="text-[#8888A0] text-sm flex items-center gap-1"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {/* Name */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#8888A0]">Name</span>
              {editingProfile ? (
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                  className="bg-[#1A1A25] border border-[#2A2A38] rounded-lg px-3 py-1.5 text-sm text-right w-40 focus:border-[#C5F467] outline-none"
                />
              ) : (
                <span className="text-sm font-medium">{profileForm.name}</span>
              )}
            </div>

            {/* Age */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#8888A0]">Age</span>
              {editingProfile ? (
                <input
                  type="number"
                  step="0.1"
                  value={profileForm.age}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, age: parseFloat(e.target.value) || 0 }))
                  }
                  className="bg-[#1A1A25] border border-[#2A2A38] rounded-lg px-3 py-1.5 text-sm text-right w-24 focus:border-[#C5F467] outline-none"
                />
              ) : (
                <span className="text-sm font-medium">{profileForm.age} yrs</span>
              )}
            </div>

            {/* Weight */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#8888A0]">Weight</span>
              {editingProfile ? (
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="0.5"
                    value={profileForm.weight_kg}
                    onChange={(e) =>
                      setProfileForm((f) => ({
                        ...f,
                        weight_kg: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="bg-[#1A1A25] border border-[#2A2A38] rounded-lg px-3 py-1.5 text-sm text-right w-20 focus:border-[#C5F467] outline-none"
                  />
                  <span className="text-xs text-[#55556A]">kg</span>
                </div>
              ) : (
                <span className="text-sm font-medium">{profileForm.weight_kg} kg</span>
              )}
            </div>

            {/* Height */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#8888A0]">Height</span>
              {editingProfile ? (
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="1"
                    value={profileForm.height_cm}
                    onChange={(e) =>
                      setProfileForm((f) => ({
                        ...f,
                        height_cm: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="bg-[#1A1A25] border border-[#2A2A38] rounded-lg px-3 py-1.5 text-sm text-right w-20 focus:border-[#C5F467] outline-none"
                  />
                  <span className="text-xs text-[#55556A]">cm</span>
                </div>
              ) : (
                <span className="text-sm font-medium">
                  {profileForm.height_cm > 0
                    ? `${profileForm.height_cm} cm`
                    : 'Not set'}
                </span>
              )}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ─── Nutrition Targets ────────────────────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target size={18} className="text-[#6BC5FF]" />
              <h2 className="font-semibold font-[family-name:var(--font-space-grotesk)]">
                Nutrition Targets
              </h2>
            </div>
            {!editingTargets ? (
              <button
                onClick={() => setEditingTargets(true)}
                className="text-[#C5F467] text-sm flex items-center gap-1"
              >
                <Pencil size={14} /> Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleSaveTargets}
                  className="text-[#C5F467] text-sm flex items-center gap-1"
                >
                  <Check size={14} /> Save
                </button>
                <button
                  onClick={() => setEditingTargets(false)}
                  className="text-[#8888A0] text-sm flex items-center gap-1"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {[
              { label: 'Daily Calories', key: 'target_calories' as const, unit: 'kcal', step: 50 },
              { label: 'Protein', key: 'target_protein' as const, unit: 'g', step: 5 },
              { label: 'Carbs', key: 'target_carbs' as const, unit: 'g', step: 10 },
              { label: 'Fat', key: 'target_fat' as const, unit: 'g', step: 5 },
              { label: 'Water', key: 'target_water_ml' as const, unit: 'ml', step: 100 },
            ].map(({ label, key, unit, step }) => (
              <div key={key} className="flex items-center justify-between">
                <span className="text-sm text-[#8888A0]">{label}</span>
                {editingTargets ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step={step}
                      value={targetsForm[key]}
                      onChange={(e) =>
                        setTargetsForm((f) => ({
                          ...f,
                          [key]: parseFloat(e.target.value) || 0,
                        }))
                      }
                      className="bg-[#1A1A25] border border-[#2A2A38] rounded-lg px-3 py-1.5 text-sm text-right w-24 focus:border-[#C5F467] outline-none"
                    />
                    <span className="text-xs text-[#55556A] w-8">{unit}</span>
                  </div>
                ) : (
                  <span className="text-sm font-medium font-mono">
                    {formatNumber(targetsForm[key])} {unit}
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* ─── Achievement Badges ───────────────────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={18} className="text-[#FFD700]" />
            <h2 className="font-semibold font-[family-name:var(--font-space-grotesk)]">
              Achievements
            </h2>
            <span className="ml-auto text-xs text-[#55556A]">
              {unlockedBadgeIds.length}/{BADGES.length}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {BADGES.map((badge) => {
              const isUnlocked = unlockedBadgeIds.includes(badge.id);
              return (
                <motion.div
                  key={badge.id}
                  className={`rounded-xl p-3 border transition-colors ${
                    isUnlocked
                      ? 'bg-[#1A1A25] border-[#FFD700]/30'
                      : 'bg-[#0E0E16] border-[#1A1A25] opacity-40'
                  }`}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="text-2xl mb-1.5">{badge.icon}</div>
                  <p
                    className={`text-xs font-semibold ${
                      isUnlocked ? 'text-[#E8E8F0]' : 'text-[#55556A]'
                    }`}
                  >
                    {badge.name}
                  </p>
                  <p className="text-[10px] text-[#55556A] mt-0.5">{badge.description}</p>
                  {isUnlocked && (
                    <div className="mt-1.5 flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#C5F467]" />
                      <span className="text-[10px] text-[#C5F467]">Unlocked</span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </Card>
      </motion.div>

      {/* ─── Notification Settings ────────────────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Bell size={18} className="text-[#C59DFF]" />
            <h2 className="font-semibold font-[family-name:var(--font-space-grotesk)]">
              Notifications
            </h2>
          </div>
          <div className="space-y-3">
            {[
              {
                label: 'Meal reminders',
                value: notifMealReminder,
                setter: setNotifMealReminder,
              },
              {
                label: 'Workout reminders',
                value: notifWorkout,
                setter: setNotifWorkout,
              },
              {
                label: 'Habit check-ins',
                value: notifHabit,
                setter: setNotifHabit,
              },
              {
                label: 'Streak alerts',
                value: notifStreak,
                setter: setNotifStreak,
              },
            ].map(({ label, value, setter }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-sm text-[#8888A0]">{label}</span>
                <button
                  onClick={() => setter(!value)}
                  className={`relative w-11 h-6 rounded-full transition-colors ${
                    value ? 'bg-[#C5F467]' : 'bg-[#2A2A38]'
                  }`}
                >
                  <motion.div
                    className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm"
                    animate={{ left: value ? 22 : 2 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                </button>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* ─── Data Management ──────────────────────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Shield size={18} className="text-[#8888A0]" />
            <h2 className="font-semibold font-[family-name:var(--font-space-grotesk)]">Data</h2>
          </div>

          <div className="space-y-3">
            <Button variant="secondary" fullWidth onClick={handleExportData}>
              <div className="flex items-center justify-center gap-2">
                <Download size={16} />
                <span>Export Data (JSON)</span>
              </div>
            </Button>

            {!showResetConfirm ? (
              <Button
                variant="ghost"
                fullWidth
                onClick={() => setShowResetConfirm(true)}
                className="!text-red-400 hover:!text-red-300"
              >
                <div className="flex items-center justify-center gap-2">
                  <Trash2 size={16} />
                  <span>Reset All Data</span>
                </div>
              </Button>
            ) : (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                <p className="text-sm text-red-400 mb-3">
                  This will permanently delete all your data. Are you sure?
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    className="flex-1 !bg-red-500/20 !text-red-400"
                    onClick={handleResetData}
                  >
                    Yes, Reset
                  </Button>
                  <Button
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setShowResetConfirm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>
      </motion.div>

      {/* ─── Version ──────────────────────────────────────────────────────────── */}
      <motion.div variants={itemVariants} className="text-center pt-2 pb-4">
        <p className="text-xs text-[#55556A]">GainTrack v1.0.0</p>
        <p className="text-[10px] text-[#33334A] mt-1">Built with discipline and protein shakes</p>
      </motion.div>
    </motion.div>
  );
}
