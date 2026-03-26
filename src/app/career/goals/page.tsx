'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Target, Plus, X, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import type { CareerGoal } from '@/components/career/KanbanPreview';

const COLUMNS: { key: CareerGoal['status']; label: string; color: string }[] = [
  { key: 'todo', label: 'TODO', color: 'text-blue-400' },
  { key: 'in-progress', label: 'IN PROGRESS', color: 'text-yellow-400' },
  { key: 'done', label: 'DONE', color: 'text-green-400' },
];

const priorityBorder: Record<string, string> = {
  high: 'border-l-red-500',
  medium: 'border-l-yellow-500',
  low: 'border-l-green-500',
};

const priorityBadge: Record<string, string> = {
  high: 'bg-red-500/20 text-red-400',
  medium: 'bg-yellow-500/20 text-yellow-400',
  low: 'bg-green-500/20 text-green-400',
};

const DEFAULT_GOALS: CareerGoal[] = [
  {
    id: 'default-1',
    title: 'Complete 100 LeetCode problems',
    priority: 'high',
    targetDate: '2026-06-30',
    status: 'in-progress',
  },
  {
    id: 'default-2',
    title: 'Learn system design fundamentals',
    priority: 'high',
    targetDate: '2026-05-15',
    status: 'todo',
  },
  {
    id: 'default-3',
    title: 'Build a full-stack portfolio project',
    priority: 'medium',
    targetDate: '2026-07-31',
    status: 'todo',
  },
  {
    id: 'default-4',
    title: 'Get AWS Cloud Practitioner cert',
    priority: 'medium',
    targetDate: '2026-08-31',
    status: 'todo',
  },
  {
    id: 'default-5',
    title: 'Complete React basics course',
    priority: 'low',
    targetDate: '2026-03-15',
    status: 'done',
  },
  {
    id: 'default-6',
    title: 'Set up GitHub profile README',
    priority: 'low',
    targetDate: '2026-03-01',
    status: 'done',
  },
  {
    id: 'default-7',
    title: 'Practice mock interviews',
    priority: 'high',
    targetDate: '2026-06-15',
    status: 'in-progress',
  },
];

function getMoveOptions(
  current: CareerGoal['status']
): { key: CareerGoal['status']; label: string }[] {
  return COLUMNS.filter((c) => c.key !== current).map((c) => ({
    key: c.key,
    label: `Move to ${c.label}`,
  }));
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<CareerGoal[]>([]);
  const [showAddForm, setShowAddForm] = useState<CareerGoal['status'] | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [newDate, setNewDate] = useState('');
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('career-goals');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.length > 0) {
          setGoals(parsed);
          return;
        }
      } catch {
        // ignore
      }
    }
    // Pre-populate with defaults
    setGoals(DEFAULT_GOALS);
    localStorage.setItem('career-goals', JSON.stringify(DEFAULT_GOALS));
  }, []);

  const saveGoals = (updated: CareerGoal[]) => {
    setGoals(updated);
    localStorage.setItem('career-goals', JSON.stringify(updated));
  };

  const moveGoal = (goalId: string, newStatus: CareerGoal['status']) => {
    const updated = goals.map((g) =>
      g.id === goalId ? { ...g, status: newStatus } : g
    );
    saveGoals(updated);
    setExpandedCard(null);
  };

  const deleteGoal = (goalId: string) => {
    const updated = goals.filter((g) => g.id !== goalId);
    saveGoals(updated);
  };

  const addGoal = (status: CareerGoal['status']) => {
    if (!newTitle.trim()) return;
    const goal: CareerGoal = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      priority: newPriority,
      targetDate: newDate || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      status,
    };
    saveGoals([...goals, goal]);
    setNewTitle('');
    setNewPriority('medium');
    setNewDate('');
    setShowAddForm(null);
  };

  return (
    <motion.div
      className="min-h-screen bg-[#0A0A0F] text-white pb-24 px-4 pt-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/career"
          className="w-8 h-8 flex items-center justify-center rounded-full bg-[#1A1A25] text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-[#6BC5FF]" />
          <h1 className="text-xl font-bold">Career Goals</h1>
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="flex gap-3 overflow-x-auto pb-4 -mx-1 px-1 snap-x">
        {COLUMNS.map((col) => {
          const colGoals = goals.filter((g) => g.status === col.key);

          return (
            <div
              key={col.key}
              className="flex-shrink-0 w-[280px] snap-start"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-3">
                <h2 className={`text-xs font-bold tracking-wider ${col.color}`}>
                  {col.label}
                  <span className="ml-1.5 text-gray-600">({colGoals.length})</span>
                </h2>
                <button
                  onClick={() => {
                    setShowAddForm(showAddForm === col.key ? null : col.key);
                    setNewTitle('');
                  }}
                  className="w-6 h-6 flex items-center justify-center rounded-lg bg-[#1A1A25] text-gray-400 hover:text-white transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Add Form */}
              {showAddForm === col.key && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mb-3"
                >
                  <Card className="space-y-2">
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Goal title..."
                      className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-lg px-2.5 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-[#6BC5FF]"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') addGoal(col.key);
                        if (e.key === 'Escape') setShowAddForm(null);
                      }}
                    />
                    <div className="flex gap-1.5">
                      {(['high', 'medium', 'low'] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setNewPriority(p)}
                          className={`text-[10px] px-2 py-1 rounded-full border transition-all ${
                            newPriority === p
                              ? priorityBadge[p] + ' border-current'
                              : 'text-gray-500 border-[#2A2A38]'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                    <input
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-lg px-2.5 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-[#6BC5FF]"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => addGoal(col.key)}
                        className="flex-1 bg-[#6BC5FF] text-black text-xs font-semibold py-1.5 rounded-lg hover:bg-[#8AD3FF] transition-colors"
                      >
                        Add
                      </button>
                      <button
                        onClick={() => setShowAddForm(null)}
                        className="px-3 bg-[#1A1A25] text-gray-400 text-xs py-1.5 rounded-lg hover:text-white transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </Card>
                </motion.div>
              )}

              {/* Cards */}
              <div className="space-y-2">
                {colGoals.length === 0 && (
                  <div className="text-center py-8 text-gray-600 text-xs bg-[#12121A] rounded-xl border border-dashed border-[#2A2A38]">
                    No goals here yet
                  </div>
                )}
                {colGoals.map((goal) => (
                  <motion.div
                    key={goal.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  >
                    <div
                      className={`bg-[#12121A] border border-[#2A2A38] rounded-xl p-3 border-l-2 ${priorityBorder[goal.priority]} cursor-pointer transition-colors hover:border-[#3A3A48]`}
                      onClick={() =>
                        setExpandedCard(expandedCard === goal.id ? null : goal.id)
                      }
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm text-white font-medium flex-1">
                          {goal.title}
                        </p>
                        <ChevronRight
                          className={`w-4 h-4 text-gray-500 flex-shrink-0 transition-transform ${
                            expandedCard === goal.id ? 'rotate-90' : ''
                          }`}
                        />
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full ${priorityBadge[goal.priority]}`}
                        >
                          {goal.priority}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {new Date(goal.targetDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      {/* Expanded Actions */}
                      {expandedCard === goal.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-3 pt-3 border-t border-[#2A2A38] space-y-1.5"
                        >
                          {getMoveOptions(goal.status).map((opt) => (
                            <button
                              key={opt.key}
                              onClick={(e) => {
                                e.stopPropagation();
                                moveGoal(goal.id, opt.key);
                              }}
                              className="w-full text-left text-xs text-[#6BC5FF] bg-[#1A1A25] rounded-lg px-3 py-2 hover:bg-[#2A2A38] transition-colors"
                            >
                              {opt.label}
                            </button>
                          ))}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteGoal(goal.id);
                            }}
                            className="w-full text-left text-xs text-red-400 bg-[#1A1A25] rounded-lg px-3 py-2 hover:bg-red-500/10 transition-colors flex items-center gap-1.5"
                          >
                            <X className="w-3 h-3" />
                            Delete
                          </button>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
