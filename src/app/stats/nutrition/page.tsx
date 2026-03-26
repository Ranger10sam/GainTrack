'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, UtensilsCrossed, CheckCircle } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  ReferenceLine,
  Area,
  AreaChart,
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

type TimeRange = 7 | 30 | 90;

interface MealLogEntry {
  date: string;
  slot: string;
  food: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

// Demo data generator
function generateDemoData(days: number): MealLogEntry[] {
  const entries: MealLogEntry[] = [];
  const foods = [
    { name: 'Chicken Breast', cal: 280, p: 42, c: 0, f: 6 },
    { name: 'Brown Rice', cal: 220, p: 5, c: 45, f: 2 },
    { name: 'Eggs (3)', cal: 210, p: 18, c: 2, f: 15 },
    { name: 'Whey Protein', cal: 120, p: 24, c: 3, f: 1 },
    { name: 'Banana', cal: 105, p: 1, c: 27, f: 0 },
    { name: 'Greek Yogurt', cal: 150, p: 15, c: 12, f: 5 },
    { name: 'Oats', cal: 300, p: 10, c: 54, f: 6 },
    { name: 'Peanut Butter', cal: 190, p: 7, c: 7, f: 16 },
    { name: 'Sweet Potato', cal: 180, p: 4, c: 41, f: 0 },
    { name: 'Salmon', cal: 350, p: 35, c: 0, f: 22 },
    { name: 'Milk (500ml)', cal: 250, p: 16, c: 24, f: 10 },
    { name: 'Dal + Rice', cal: 380, p: 14, c: 60, f: 6 },
    { name: 'Paneer Tikka', cal: 300, p: 20, c: 8, f: 22 },
    { name: 'Mixed Nuts', cal: 170, p: 5, c: 6, f: 15 },
    { name: 'Chapati (2)', cal: 200, p: 6, c: 36, f: 4 },
  ];
  const slots = ['breakfast', 'lunch', 'snack', 'dinner'];

  const today = new Date();
  for (let d = 0; d < days; d++) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    const dateStr = date.toISOString().split('T')[0];

    const mealsCount = 3 + Math.floor(Math.random() * 3); // 3-5 meals
    for (let m = 0; m < mealsCount; m++) {
      const food = foods[Math.floor(Math.random() * foods.length)];
      const slot = slots[Math.min(m, slots.length - 1)];
      entries.push({
        date: dateStr,
        slot,
        food: food.name,
        calories: food.cal + Math.floor(Math.random() * 60 - 30),
        protein: food.p + Math.floor(Math.random() * 6 - 3),
        carbs: food.c + Math.floor(Math.random() * 10 - 5),
        fat: food.f + Math.floor(Math.random() * 4 - 2),
      });
    }
  }
  return entries;
}

function loadMealData(): MealLogEntry[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('gaintrack_meals');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 5) return parsed;
    }
  } catch {
    // ignore
  }
  return null;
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

const MACRO_COLORS = ['#C5F467', '#6BC5FF', '#FF6B6B'];
const SLOT_COLORS = ['#FFD700', '#C5F467', '#C59DFF', '#FF6B6B'];

export default function NutritionStatsPage() {
  const [range, setRange] = useState<TimeRange>(30);
  const [data, setData] = useState<MealLogEntry[]>([]);

  useEffect(() => {
    const stored = loadMealData();
    setData(stored ?? generateDemoData(90));
  }, []);

  const filteredData = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - range);
    const cutoffStr = cutoff.toISOString().split('T')[0];
    return data.filter((d) => d.date >= cutoffStr);
  }, [data, range]);

  // Daily aggregates
  const dailyAgg = useMemo(() => {
    const map: Record<string, { cal: number; protein: number; carbs: number; fat: number }> = {};
    filteredData.forEach((e) => {
      if (!map[e.date]) map[e.date] = { cal: 0, protein: 0, carbs: 0, fat: 0 };
      map[e.date].cal += e.calories;
      map[e.date].protein += e.protein;
      map[e.date].carbs += e.carbs;
      map[e.date].fat += e.fat;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, v]) => ({
        date: date.slice(5), // MM-DD
        calories: v.cal,
        protein: v.protein,
        carbs: v.carbs,
        fat: v.fat,
      }));
  }, [filteredData]);

  // Macro totals for pie
  const macroTotals = useMemo(() => {
    const totals = { protein: 0, carbs: 0, fat: 0 };
    filteredData.forEach((e) => {
      totals.protein += e.protein;
      totals.carbs += e.carbs;
      totals.fat += e.fat;
    });
    return [
      { name: 'Protein', value: totals.protein, color: '#C5F467' },
      { name: 'Carbs', value: totals.carbs, color: '#6BC5FF' },
      { name: 'Fat', value: totals.fat, color: '#FF6B6B' },
    ];
  }, [filteredData]);

  // Top 10 foods
  const topFoods = useMemo(() => {
    const map: Record<string, number> = {};
    filteredData.forEach((e) => {
      map[e.food] = (map[e.food] || 0) + 1;
    });
    return Object.entries(map)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));
  }, [filteredData]);

  // Protein per slot
  const slotProtein = useMemo(() => {
    const map: Record<string, number> = {};
    filteredData.forEach((e) => {
      const label = e.slot.charAt(0).toUpperCase() + e.slot.slice(1);
      map[label] = (map[label] || 0) + e.protein;
    });
    return Object.entries(map).map(([name, value], i) => ({
      name,
      value,
      color: SLOT_COLORS[i % SLOT_COLORS.length],
    }));
  }, [filteredData]);

  // Laziness compliance: days that hit >= 2500 cal
  const compliance = useMemo(() => {
    if (dailyAgg.length === 0) return 0;
    const hit = dailyAgg.filter((d) => d.calories >= 2400).length;
    return Math.round((hit / dailyAgg.length) * 100);
  }, [dailyAgg]);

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
          <UtensilsCrossed size={20} className="text-[#C5F467]" />
          <h1 className="text-xl font-bold text-[#E8E8F0]">
            Nutrition Analytics
          </h1>
        </div>
      </motion.div>

      {/* Time Range Selector */}
      <motion.div variants={itemVariants} className="flex gap-2">
        {([7, 30, 90] as TimeRange[]).map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              range === r
                ? 'bg-[#C5F467] text-[#0A0A0F]'
                : 'bg-[#1A1A25] text-[#8888A0] border border-[#2A2A38]'
            }`}
          >
            {r}D
          </button>
        ))}
      </motion.div>

      {/* Daily Calorie Trend */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Daily Calorie Trend
          </h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyAgg}>
                <defs>
                  <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C5F467" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#C5F467" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                  domain={['auto', 'auto']}
                />
                <Tooltip {...TOOLTIP_STYLE} />
                <ReferenceLine
                  y={2500}
                  stroke="#FFD700"
                  strokeDasharray="5 5"
                  label={{
                    value: '2500 target',
                    fill: '#FFD700',
                    fontSize: 10,
                    position: 'right',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="calories"
                  stroke="#C5F467"
                  strokeWidth={2}
                  fill="url(#calGrad)"
                  dot={false}
                  animationDuration={800}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      {/* Daily Protein Trend */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Daily Protein Trend
          </h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyAgg}>
                <defs>
                  <linearGradient id="protGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6BC5FF" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#6BC5FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                <ReferenceLine
                  y={135}
                  stroke="#FFD700"
                  strokeDasharray="5 5"
                  label={{
                    value: '135g target',
                    fill: '#FFD700',
                    fontSize: 10,
                    position: 'right',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="protein"
                  stroke="#6BC5FF"
                  strokeWidth={2}
                  fill="url(#protGrad)"
                  dot={false}
                  animationDuration={800}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      {/* Macro Distribution */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Macro Distribution
          </h3>
          <div className="h-52 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={macroTotals}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  animationDuration={800}
                >
                  {macroTotals.map((entry, idx) => (
                    <Cell key={idx} fill={MACRO_COLORS[idx]} />
                  ))}
                </Pie>
                <Tooltip {...TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 pr-2">
              {macroTotals.map((m) => (
                <div key={m.name} className="flex items-center gap-2 whitespace-nowrap">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: m.color }}
                  />
                  <span className="text-xs text-[#8888A0]">{m.name}</span>
                  <span className="text-xs font-mono text-[#E8E8F0]">
                    {m.value}g
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Most Logged Foods */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Most Logged Foods
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topFoods} layout="vertical" margin={{ left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A38" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: '#55556A', fontSize: 10 }}
                  axisLine={{ stroke: '#2A2A38' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: '#8888A0', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={80}
                />
                <Tooltip {...TOOLTIP_STYLE} />
                <Bar
                  dataKey="count"
                  fill="#C5F467"
                  radius={[0, 6, 6, 0]}
                  animationDuration={800}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      {/* Meal Slot Distribution */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Protein by Meal Slot
          </h3>
          <div className="h-52 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slotProtein}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  animationDuration={800}
                >
                  {slotProtein.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip {...TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 pr-2">
              {slotProtein.map((s) => (
                <div key={s.name} className="flex items-center gap-2 whitespace-nowrap">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="text-xs text-[#8888A0]">{s.name}</span>
                  <span className="text-xs font-mono text-[#E8E8F0]">
                    {s.value}g
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Compliance Card */}
      <motion.div variants={itemVariants}>
        <Card gradient="linear-gradient(135deg, #C5F46715, transparent)">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#C5F46720] flex items-center justify-center">
              <CheckCircle size={28} className="text-[#C5F467]" />
            </div>
            <div>
              <p className="text-xs text-[#8888A0]">Calorie Target Compliance</p>
              <p className="text-3xl font-bold font-mono text-[#C5F467]">
                {compliance}%
              </p>
              <p className="text-xs text-[#55556A] mt-0.5">
                Days hitting 2400+ cal in selected period
              </p>
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
