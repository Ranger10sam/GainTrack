'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Dumbbell } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import Card from '@/components/ui/Card';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 15 },
  },
};

type TimeRange = 30 | 60 | 90;

interface WorkoutSession {
  date: string;
  type: string;
  durationMin: number;
  exercises: {
    name: string;
    sets: { reps: number; weight: number }[];
  }[];
}

const TOOLTIP_STYLE = {
  contentStyle: {
    backgroundColor: '#1A1A25',
    border: '1px solid #2A2A38',
    borderRadius: '12px',
    color: '#E8E8F0',
    fontSize: '12px',
  },
  itemStyle: { color: '#E8E8F0' },
  labelStyle: { color: '#8888A0' },
};

function generateDemoWorkouts(): WorkoutSession[] {
  const sessions: WorkoutSession[] = [];
  const today = new Date();
  const types = ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'];

  // Simulate training 4-5 days/week for 90 days
  for (let d = 90; d >= 0; d--) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    const dayOfWeek = date.getDay();

    // Rest on Sunday, sometimes Saturday
    if (dayOfWeek === 0) continue;
    if (dayOfWeek === 6 && Math.random() > 0.4) continue;
    // Occasional extra rest day
    if (Math.random() < 0.15) continue;

    const typeIdx = sessions.length % types.length;
    const type = types[typeIdx];
    const weekNum = Math.floor(d / 7);
    const progressFactor = 1 + (90 - d) * 0.003; // Gradual strength increase

    let exercises: WorkoutSession['exercises'] = [];

    if (type === 'Push') {
      exercises = [
        {
          name: 'Bench Press',
          sets: Array.from({ length: 4 }, () => ({
            reps: 6 + Math.floor(Math.random() * 3),
            weight: Math.round((50 + Math.random() * 5) * progressFactor),
          })),
        },
        {
          name: 'OHP',
          sets: Array.from({ length: 3 }, () => ({
            reps: 8 + Math.floor(Math.random() * 3),
            weight: Math.round((30 + Math.random() * 3) * progressFactor),
          })),
        },
        {
          name: 'Incline DB Press',
          sets: Array.from({ length: 3 }, () => ({
            reps: 10 + Math.floor(Math.random() * 3),
            weight: Math.round(16 * progressFactor),
          })),
        },
      ];
    } else if (type === 'Pull') {
      exercises = [
        {
          name: 'Barbell Row',
          sets: Array.from({ length: 4 }, () => ({
            reps: 8 + Math.floor(Math.random() * 3),
            weight: Math.round((45 + Math.random() * 5) * progressFactor),
          })),
        },
        {
          name: 'Pull-ups',
          sets: Array.from({ length: 3 }, () => ({
            reps: 6 + Math.floor(Math.random() * 4),
            weight: 0,
          })),
        },
        {
          name: 'Face Pulls',
          sets: Array.from({ length: 3 }, () => ({
            reps: 12 + Math.floor(Math.random() * 4),
            weight: Math.round(12 * progressFactor),
          })),
        },
      ];
    } else {
      exercises = [
        {
          name: 'Squat',
          sets: Array.from({ length: 4 }, () => ({
            reps: 5 + Math.floor(Math.random() * 3),
            weight: Math.round((60 + Math.random() * 5) * progressFactor),
          })),
        },
        {
          name: 'Romanian Deadlift',
          sets: Array.from({ length: 3 }, () => ({
            reps: 8 + Math.floor(Math.random() * 3),
            weight: Math.round((50 + Math.random() * 5) * progressFactor),
          })),
        },
        {
          name: 'Leg Press',
          sets: Array.from({ length: 3 }, () => ({
            reps: 10 + Math.floor(Math.random() * 4),
            weight: Math.round((100 + Math.random() * 10) * progressFactor),
          })),
        },
      ];
    }

    sessions.push({
      date: date.toISOString().split('T')[0],
      type,
      durationMin: 45 + Math.floor(Math.random() * 25),
      exercises,
    });
  }
  return sessions;
}

function estimateE1RM(weight: number, reps: number): number {
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30));
}

export default function GymStatsPage() {
  const [range, setRange] = useState<TimeRange>(90);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('gaintrack_workouts');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 5) {
          setSessions(parsed);
          return;
        }
      }
    } catch {
      // ignore
    }
    setSessions(generateDemoWorkouts());
  }, []);

  const filtered = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - range);
    const cutoffStr = cutoff.toISOString().split('T')[0];
    return sessions.filter((s) => s.date >= cutoffStr);
  }, [sessions, range]);

  // Training frequency heatmap - last 12 weeks grid
  const heatmapData = useMemo(() => {
    const dateSet = new Set(filtered.map((s) => s.date));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weeks: { date: string; trained: boolean; future: boolean }[][] = [];

    const totalDays = 12 * 7;
    const dayOfWeek = today.getDay();
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - totalDays + 1 - dayOfWeek);

    const current = new Date(startDate);
    for (let w = 0; w < 13; w++) {
      const week: { date: string; trained: boolean; future: boolean }[] = [];
      for (let d = 0; d < 7; d++) {
        const dateStr = current.toISOString().split('T')[0];
        week.push({
          date: dateStr,
          trained: dateSet.has(dateStr),
          future: current > today,
        });
        current.setDate(current.getDate() + 1);
      }
      weeks.push(week);
    }
    return weeks.slice(-12);
  }, [filtered]);

  // Weekly volume (total sets * reps * weight)
  const weeklyVolume = useMemo(() => {
    const map: Record<string, number> = {};
    filtered.forEach((s) => {
      const d = new Date(s.date);
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const key = weekStart.toISOString().split('T')[0];
      let vol = 0;
      s.exercises.forEach((ex) => {
        ex.sets.forEach((set) => {
          vol += set.reps * (set.weight || 10); // bodyweight = 10 for volume calc
        });
      });
      map[key] = (map[key] || 0) + vol;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([week, volume]) => ({
        week: week.slice(5),
        volume: Math.round(volume),
      }));
  }, [filtered]);

  // E1RM trends for main lifts
  const e1rmTrends = useMemo(() => {
    const lifts = ['Bench Press', 'Squat', 'OHP'];
    const data: Record<string, Record<string, number>> = {};

    filtered.forEach((s) => {
      s.exercises.forEach((ex) => {
        if (lifts.includes(ex.name)) {
          let best1rm = 0;
          ex.sets.forEach((set) => {
            if (set.weight > 0) {
              const e = estimateE1RM(set.weight, set.reps);
              if (e > best1rm) best1rm = e;
            }
          });
          if (best1rm > 0) {
            if (!data[s.date]) data[s.date] = {};
            data[s.date][ex.name] = best1rm;
          }
        }
      });
    });

    return Object.entries(data)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, lifts]) => ({
        date: date.slice(5),
        ...lifts,
      }));
  }, [filtered]);

  // Session duration trend
  const durationData = useMemo(() => {
    return filtered.map((s) => ({
      date: s.date.slice(5),
      duration: s.durationMin,
    }));
  }, [filtered]);

  // Stats
  const stats = useMemo(() => {
    const totalSessions = filtered.length;
    const avgDuration =
      totalSessions > 0
        ? Math.round(
            filtered.reduce((sum, s) => sum + s.durationMin, 0) / totalSessions
          )
        : 0;
    const weeks = range / 7;
    const freq = weeks > 0 ? (totalSessions / weeks).toFixed(1) : '0';
    return { totalSessions, avgDuration, freq };
  }, [filtered, range]);

  const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <motion.div
      className="px-4 pt-6 pb-8 space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center gap-3">
        <Link
          href="/stats"
          className="w-9 h-9 rounded-xl bg-[#1A1A25] border border-[#2A2A38] flex items-center justify-center"
        >
          <ArrowLeft size={18} className="text-[#8888A0]" />
        </Link>
        <div className="flex items-center gap-2">
          <Dumbbell size={20} className="text-[#FF6B6B]" />
          <h1 className="text-xl font-bold text-[#E8E8F0]">
            Workout Analytics
          </h1>
        </div>
      </motion.div>

      {/* Time Range */}
      <motion.div variants={itemVariants} className="flex gap-2">
        {([30, 60, 90] as TimeRange[]).map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              range === r
                ? 'bg-[#FF6B6B] text-[#0A0A0F]'
                : 'bg-[#1A1A25] text-[#8888A0] border border-[#2A2A38]'
            }`}
          >
            {r}D
          </button>
        ))}
      </motion.div>

      {/* Stats Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-3 gap-3">
        <Card>
          <div className="text-center">
            <p className="text-lg font-bold font-mono text-[#FF6B6B]">
              {stats.totalSessions}
            </p>
            <p className="text-[10px] text-[#8888A0]">Sessions</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-lg font-bold font-mono text-[#FFD700]">
              {stats.freq}/w
            </p>
            <p className="text-[10px] text-[#8888A0]">Frequency</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-lg font-bold font-mono text-[#C59DFF]">
              {stats.avgDuration}m
            </p>
            <p className="text-[10px] text-[#8888A0]">Avg Duration</p>
          </div>
        </Card>
      </motion.div>

      {/* Training Frequency Heatmap */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Training Frequency
          </h3>
          <div className="flex gap-1">
            {/* Day labels */}
            <div className="flex flex-col gap-1 mr-1">
              {DAY_LABELS.map((label, i) => (
                <div
                  key={i}
                  className="text-[10px] text-[#55556A] h-[14px] flex items-center justify-end leading-none w-4"
                >
                  {i % 2 === 1 ? label : ''}
                </div>
              ))}
            </div>
            {/* Grid */}
            <div className="flex gap-1 flex-1 overflow-x-auto">
              {heatmapData.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-1">
                  {week.map((day, di) => (
                    <div
                      key={`${wi}-${di}`}
                      className="w-[14px] h-[14px] rounded-sm transition-colors"
                      style={{
                        backgroundColor: day.future
                          ? 'transparent'
                          : day.trained
                          ? '#FF6B6B'
                          : '#1A1A25',
                      }}
                      title={`${day.date}: ${day.trained ? 'Trained' : 'Rest'}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3 text-xs text-[#55556A]">
            <div className="w-[14px] h-[14px] rounded-sm bg-[#1A1A25]" />
            <span>Rest</span>
            <div className="w-[14px] h-[14px] rounded-sm bg-[#FF6B6B]" />
            <span>Trained</span>
          </div>
        </Card>
      </motion.div>

      {/* Volume Per Week */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Weekly Training Volume
          </h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyVolume}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A38" />
                <XAxis
                  dataKey="week"
                  tick={{ fill: '#55556A', fontSize: 10 }}
                  axisLine={{ stroke: '#2A2A38' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#55556A', fontSize: 10 }}
                  axisLine={{ stroke: '#2A2A38' }}
                  tickLine={false}
                />
                <Tooltip {...TOOLTIP_STYLE} />
                <Bar
                  dataKey="volume"
                  fill="#FF6B6B"
                  radius={[6, 6, 0, 0]}
                  animationDuration={800}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      {/* Estimated 1RM Trends */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Estimated 1RM Progress
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={e1rmTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A38" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#55556A', fontSize: 10 }}
                  axisLine={{ stroke: '#2A2A38' }}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fill: '#55556A', fontSize: 10 }}
                  axisLine={{ stroke: '#2A2A38' }}
                  tickLine={false}
                />
                <Tooltip {...TOOLTIP_STYLE} />
                <Line
                  type="monotone"
                  dataKey="Bench Press"
                  stroke="#FF6B6B"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  connectNulls
                  animationDuration={800}
                />
                <Line
                  type="monotone"
                  dataKey="Squat"
                  stroke="#C5F467"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  connectNulls
                  animationDuration={800}
                />
                <Line
                  type="monotone"
                  dataKey="OHP"
                  stroke="#6BC5FF"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  connectNulls
                  animationDuration={800}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-[#FF6B6B] rounded" />
              <span className="text-[10px] text-[#8888A0]">Bench</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-[#C5F467] rounded" />
              <span className="text-[10px] text-[#8888A0]">Squat</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-[#6BC5FF] rounded" />
              <span className="text-[10px] text-[#8888A0]">OHP</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Session Duration */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Session Duration (min)
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={durationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A38" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#55556A', fontSize: 10 }}
                  axisLine={{ stroke: '#2A2A38' }}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fill: '#55556A', fontSize: 10 }}
                  axisLine={{ stroke: '#2A2A38' }}
                  tickLine={false}
                />
                <Tooltip {...TOOLTIP_STYLE} />
                <Line
                  type="monotone"
                  dataKey="duration"
                  stroke="#C59DFF"
                  strokeWidth={2}
                  dot={false}
                  animationDuration={800}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
