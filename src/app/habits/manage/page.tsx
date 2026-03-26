'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, ChevronUp, ChevronDown, Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import Link from 'next/link';
import type { Habit } from '@/types';

const HABITS_STORAGE_KEY = 'gaintrack-habits';

const DEFAULT_HABITS: Habit[] = [
  { id: 'h1', user_id: '', name: 'Morning shake consumed', category: 'fitness', icon: '🥤', accent_color: '#C5F467', is_active: true, created_at: '' },
  { id: 'h2', user_id: '', name: 'Gym session completed', category: 'fitness', icon: '🏋️', accent_color: '#C5F467', is_active: true, created_at: '' },
  { id: 'h3', user_id: '', name: 'Post-workout protein taken', category: 'fitness', icon: '💪', accent_color: '#C5F467', is_active: true, created_at: '' },
  { id: 'h4', user_id: '', name: 'Laziness fix consumed', category: 'fitness', icon: '⚡', accent_color: '#C5F467', is_active: true, created_at: '' },
  { id: 'h5', user_id: '', name: 'Creatine taken', category: 'fitness', icon: '💊', accent_color: '#C5F467', is_active: true, created_at: '' },
  { id: 'h6', user_id: '', name: 'LeetCode problem solved', category: 'career', icon: '🧠', accent_color: '#6BC5FF', is_active: true, created_at: '' },
  { id: 'h7', user_id: '', name: 'Coding/project work (30+ min)', category: 'career', icon: '💻', accent_color: '#6BC5FF', is_active: true, created_at: '' },
  { id: 'h8', user_id: '', name: 'Technical reading (15+ min)', category: 'career', icon: '📖', accent_color: '#6BC5FF', is_active: true, created_at: '' },
  { id: 'h9', user_id: '', name: 'Guitar practice (15+ min)', category: 'lifestyle', icon: '🎸', accent_color: '#C59DFF', is_active: true, created_at: '' },
  { id: 'h10', user_id: '', name: '7+ hours sleep', category: 'lifestyle', icon: '😴', accent_color: '#C59DFF', is_active: true, created_at: '' },
  { id: 'h11', user_id: '', name: 'No junk food', category: 'lifestyle', icon: '🚫', accent_color: '#C59DFF', is_active: true, created_at: '' },
  { id: 'h12', user_id: '', name: '5000+ steps', category: 'lifestyle', icon: '🚶', accent_color: '#C59DFF', is_active: true, created_at: '' },
  { id: 'h13', user_id: '', name: 'Journaling', category: 'lifestyle', icon: '📓', accent_color: '#C59DFF', is_active: true, created_at: '' },
];

const CATEGORY_ACCENTS: Record<string, string> = {
  fitness: '#C5F467',
  career: '#6BC5FF',
  lifestyle: '#C59DFF',
};

function loadHabits(): Habit[] {
  if (typeof window === 'undefined') return DEFAULT_HABITS;
  try {
    const stored = localStorage.getItem(HABITS_STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(DEFAULT_HABITS));
  return DEFAULT_HABITS;
}

function saveHabits(habits: Habit[]) {
  localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits));
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100, damping: 15 } },
};

export default function ManageHabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [mounted, setMounted] = useState(false);

  // Add/edit form state
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<'fitness' | 'career' | 'lifestyle'>('fitness');
  const [formIcon, setFormIcon] = useState('');

  useEffect(() => {
    setHabits(loadHabits());
    setMounted(true);
  }, []);

  function persist(updated: Habit[]) {
    setHabits(updated);
    saveHabits(updated);
  }

  // ─── CRUD ────────────────────────────────────────────────────────────────────

  function handleAdd() {
    if (!formName.trim()) return;
    const newHabit: Habit = {
      id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      user_id: '',
      name: formName.trim(),
      category: formCategory,
      icon: formIcon.trim() || '✅',
      accent_color: CATEGORY_ACCENTS[formCategory],
      is_active: true,
      created_at: new Date().toISOString(),
    };
    persist([...habits, newHabit]);
    resetForm();
  }

  function handleUpdate() {
    if (!editId || !formName.trim()) return;
    persist(
      habits.map((h) =>
        h.id === editId
          ? { ...h, name: formName.trim(), category: formCategory, icon: formIcon.trim() || h.icon, accent_color: CATEGORY_ACCENTS[formCategory] }
          : h,
      ),
    );
    resetForm();
  }

  function handleDelete(id: string) {
    persist(habits.filter((h) => h.id !== id));
  }

  function handleToggleActive(id: string) {
    persist(habits.map((h) => (h.id === id ? { ...h, is_active: !h.is_active } : h)));
  }

  function handleReorder(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= habits.length) return;
    const updated = [...habits];
    [updated[index], updated[target]] = [updated[target], updated[index]];
    persist(updated);
  }

  function startEdit(habit: Habit) {
    setEditId(habit.id);
    setFormName(habit.name);
    setFormCategory(habit.category);
    setFormIcon(habit.icon);
    setShowForm(true);
  }

  function resetForm() {
    setShowForm(false);
    setEditId(null);
    setFormName('');
    setFormCategory('fitness');
    setFormIcon('');
  }

  if (!mounted) return null;

  return (
    <motion.div
      className="px-4 pt-6 pb-24 space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center gap-3">
        <Link
          href="/habits"
          className="p-2 rounded-lg bg-[#1A1A25] border border-[#2A2A38] text-[#8888A0] hover:text-[#E8E8F0] transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <h1 className="text-xl font-bold font-[family-name:var(--font-space-grotesk)] text-[#E8E8F0]">
          Manage Habits
        </h1>
      </motion.div>

      {/* Add / Edit form */}
      <motion.div variants={itemVariants}>
        {!showForm ? (
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="flex items-center gap-2 w-full py-3 px-4 rounded-xl bg-accent-habits/10 border border-accent-habits/25 text-accent-habits text-sm font-medium hover:bg-accent-habits/15 transition-colors"
          >
            <Plus size={18} />
            Add New Habit
          </button>
        ) : (
          <div className="space-y-3 bg-[#12121A] border border-[#2A2A38] rounded-xl p-4">
            <h3 className="text-sm font-semibold text-[#E8E8F0]">
              {editId ? 'Edit Habit' : 'New Habit'}
            </h3>

            {/* Name */}
            <input
              type="text"
              placeholder="Habit name"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-lg px-3 py-2 text-sm text-[#E8E8F0] placeholder-[#55556A] outline-none focus:border-accent-habits/50"
            />

            {/* Category */}
            <select
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value as 'fitness' | 'career' | 'lifestyle')}
              className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-lg px-3 py-2 text-sm text-[#E8E8F0] outline-none focus:border-accent-habits/50"
            >
              <option value="fitness">Fitness & Nutrition</option>
              <option value="career">Career & Growth</option>
              <option value="lifestyle">Lifestyle & Wellness</option>
            </select>

            {/* Icon */}
            <input
              type="text"
              placeholder="Icon (emoji, e.g. 🏋️)"
              value={formIcon}
              onChange={(e) => setFormIcon(e.target.value)}
              className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-lg px-3 py-2 text-sm text-[#E8E8F0] placeholder-[#55556A] outline-none focus:border-accent-habits/50"
            />

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={editId ? handleUpdate : handleAdd}
                className="flex-1 py-2 rounded-lg bg-accent-habits text-[#0A0A0F] text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                {editId ? 'Update' : 'Add'}
              </button>
              <button
                onClick={resetForm}
                className="px-4 py-2 rounded-lg bg-[#1A1A25] border border-[#2A2A38] text-[#8888A0] text-sm hover:text-[#E8E8F0] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Habit list */}
      <motion.div variants={itemVariants} className="space-y-2">
        {habits.map((habit, index) => (
          <motion.div
            key={habit.id}
            layout
            className={`flex items-center gap-2 bg-[#12121A] border border-[#2A2A38] rounded-xl px-3 py-2.5 ${
              !habit.is_active ? 'opacity-50' : ''
            }`}
          >
            {/* Icon + name */}
            <span className="text-sm">{habit.icon}</span>
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: habit.accent_color }}
            />
            <span className="text-sm text-[#E8E8F0] flex-1 truncate">{habit.name}</span>

            {/* Reorder */}
            <button
              onClick={() => handleReorder(index, -1)}
              disabled={index === 0}
              className="p-1 text-[#55556A] hover:text-[#8888A0] disabled:opacity-20"
            >
              <ChevronUp size={14} />
            </button>
            <button
              onClick={() => handleReorder(index, 1)}
              disabled={index === habits.length - 1}
              className="p-1 text-[#55556A] hover:text-[#8888A0] disabled:opacity-20"
            >
              <ChevronDown size={14} />
            </button>

            {/* Toggle active */}
            <button
              onClick={() => handleToggleActive(habit.id)}
              className="p-1"
              title={habit.is_active ? 'Deactivate' : 'Activate'}
            >
              {habit.is_active ? (
                <ToggleRight size={18} className="text-accent-nutrition" />
              ) : (
                <ToggleLeft size={18} className="text-[#55556A]" />
              )}
            </button>

            {/* Edit */}
            <button
              onClick={() => startEdit(habit)}
              className="p-1 text-[#55556A] hover:text-accent-career"
            >
              <Pencil size={14} />
            </button>

            {/* Delete */}
            <button
              onClick={() => handleDelete(habit.id)}
              className="p-1 text-[#55556A] hover:text-accent-gym"
            >
              <Trash2 size={14} />
            </button>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
