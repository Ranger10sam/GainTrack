'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Dumbbell, Clock, TrendingUp, ChevronRight, Moon, Plus, Zap, Target } from 'lucide-react';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import { workoutTemplates } from '@/lib/workout-templates';

interface WorkoutHistoryEntry {
  id: string;
  date: string;
  templateId: string;
  templateLabel: string;
  duration: number;
  totalVolume: number;
  prs: number;
}

const TEMPLATE_META: Record<string, { focus: string; icon: typeof Zap }> = {
  upper_a: { focus: 'Strength', icon: Zap },
  lower_a: { focus: 'Strength', icon: Zap },
  upper_b: { focus: 'Hypertrophy', icon: Target },
  lower_b: { focus: 'Hypertrophy', icon: Target },
};

function formatVolume(vol: number): string {
  return vol.toLocaleString('en-IN');
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function GymPage() {
  const [history, setHistory] = useState<WorkoutHistoryEntry[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('workout_history');
      if (stored) {
        const parsed: WorkoutHistoryEntry[] = JSON.parse(stored);
        setHistory(parsed.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      }
    } catch {
      // ignore
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A10] text-[#E8E8F0] pb-24">
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#C5F467]/10 flex items-center justify-center">
            <Dumbbell size={22} className="text-[#C5F467]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)]">
              Workouts
            </h1>
            <p className="text-sm text-[#8888A0]">Choose a template to start</p>
          </div>
        </div>
      </div>

      {/* Start Workout Section */}
      <div className="px-4 mb-6">
        <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider mb-3">
          Start Workout
        </h2>

        <div className="grid grid-cols-2 gap-3">
          {workoutTemplates.map((template, index) => {
            const meta = TEMPLATE_META[template.id] || { focus: 'General', icon: Zap };
            const FocusIcon = meta.icon;
            return (
              <motion.div
                key={template.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/gym/session?template=${template.id}`}>
                  <Card
                    className="h-full hover:border-[#C5F467]/30 transition-colors"
                    gradient={
                      meta.focus === 'Strength'
                        ? 'linear-gradient(135deg, #C5F467 0%, transparent 60%)'
                        : 'linear-gradient(135deg, #6C63FF 0%, transparent 60%)'
                    }
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[#1A1A25] text-[#8888A0]">
                          {meta.focus}
                        </span>
                        <FocusIcon size={14} className="text-[#8888A0]" />
                      </div>
                      <h3 className="font-semibold text-sm font-[family-name:var(--font-space-grotesk)]">
                        {template.label.split('(')[0].trim()}
                      </h3>
                      <p className="text-xs text-[#8888A0]">
                        {template.exercises.length} exercises
                      </p>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Rest Day & Custom */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="hover:border-[#2A2A38] transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#1A1A25] flex items-center justify-center">
                  <Moon size={16} className="text-[#8888A0]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Rest Day</h3>
                  <p className="text-xs text-[#8888A0]">Log recovery</p>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Link href="/gym/session?template=custom">
              <Card className="hover:border-[#C5F467]/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1A1A25] flex items-center justify-center">
                    <Plus size={16} className="text-[#C5F467]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">Custom</h3>
                    <p className="text-xs text-[#8888A0]">Free workout</p>
                  </div>
                </div>
              </Card>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Recent History */}
      <div className="px-4">
        <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider mb-3">
          Recent Workouts
        </h2>

        {history.length === 0 ? (
          <Card>
            <div className="text-center py-6">
              <Dumbbell size={32} className="text-[#2A2A38] mx-auto mb-2" />
              <p className="text-sm text-[#8888A0]">No workouts logged yet.</p>
              <p className="text-xs text-[#555570] mt-1">
                Start a session to see your history here.
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-2">
            {history.slice(0, 10).map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
              >
                <Card className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-semibold">{entry.templateLabel}</h3>
                      {entry.prs > 0 && (
                        <span className="text-xs bg-[#C5F467]/10 text-[#C5F467] px-1.5 py-0.5 rounded-full">
                          {entry.prs} PR{entry.prs > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-[#8888A0]">
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {entry.duration} min
                      </span>
                      <span className="flex items-center gap-1">
                        <TrendingUp size={12} />
                        {formatVolume(entry.totalVolume)} kg
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#555570]">{formatDate(entry.date)}</span>
                    <ChevronRight size={16} className="text-[#2A2A38]" />
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
