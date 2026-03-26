'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Scale, Plus, Save } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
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

interface WeightEntry {
  date: string;
  weight: number;
}

interface BodyMeasurements {
  chest: string;
  waist: string;
  arms: string;
  shoulders: string;
}

const STORAGE_KEY_WEIGHT = 'gaintrack_weight_log';
const STORAGE_KEY_MEASUREMENTS = 'gaintrack_body_measurements';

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

function generateDemoWeightData(): WeightEntry[] {
  const entries: WeightEntry[] = [];
  const today = new Date();
  let weight = 62.5;
  for (let d = 90; d >= 0; d--) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    // Simulate gradual weight gain ~0.2kg/week with noise
    weight += (0.2 / 7) + (Math.random() - 0.45) * 0.15;
    weight = Math.round(weight * 10) / 10;
    // Log roughly every 2-3 days
    if (d % 3 === 0 || d % 2 === 0) {
      entries.push({
        date: date.toISOString().split('T')[0],
        weight,
      });
    }
  }
  return entries;
}

export default function BodyStatsPage() {
  const [weightLog, setWeightLog] = useState<WeightEntry[]>([]);
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newWeight, setNewWeight] = useState('');
  const [measurements, setMeasurements] = useState<BodyMeasurements>({
    chest: '',
    waist: '',
    arms: '',
    shoulders: '',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_WEIGHT);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 3) {
          setWeightLog(parsed);
        } else {
          setWeightLog(generateDemoWeightData());
        }
      } else {
        setWeightLog(generateDemoWeightData());
      }
    } catch {
      setWeightLog(generateDemoWeightData());
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY_MEASUREMENTS);
      if (raw) setMeasurements(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const addWeight = useCallback(() => {
    if (!newWeight || isNaN(parseFloat(newWeight))) return;
    const entry: WeightEntry = {
      date: newDate,
      weight: parseFloat(newWeight),
    };
    const updated = [...weightLog.filter((e) => e.date !== newDate), entry].sort(
      (a, b) => a.date.localeCompare(b.date)
    );
    setWeightLog(updated);
    localStorage.setItem(STORAGE_KEY_WEIGHT, JSON.stringify(updated));
    setNewWeight('');
  }, [newDate, newWeight, weightLog]);

  const saveMeasurements = useCallback(() => {
    localStorage.setItem(STORAGE_KEY_MEASUREMENTS, JSON.stringify(measurements));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [measurements]);

  // Chart data with target band
  const chartData = useMemo(() => {
    if (weightLog.length === 0) return [];
    const startWeight = weightLog[0].weight;
    return weightLog.map((entry) => {
      const daysSinceStart =
        (new Date(entry.date).getTime() - new Date(weightLog[0].date).getTime()) /
        (1000 * 60 * 60 * 24);
      const weeksSinceStart = daysSinceStart / 7;
      return {
        date: entry.date.slice(5),
        weight: entry.weight,
        targetLow: Math.round((startWeight + weeksSinceStart * 0.15) * 10) / 10,
        targetHigh: Math.round((startWeight + weeksSinceStart * 0.3) * 10) / 10,
      };
    });
  }, [weightLog]);

  // Stats
  const stats = useMemo(() => {
    if (weightLog.length < 2) return null;
    const first = weightLog[0];
    const last = weightLog[weightLog.length - 1];
    const totalGain = Math.round((last.weight - first.weight) * 10) / 10;
    const weeks =
      (new Date(last.date).getTime() - new Date(first.date).getTime()) /
      (1000 * 60 * 60 * 24 * 7);
    const weeklyRate = weeks > 0 ? Math.round((totalGain / weeks) * 100) / 100 : 0;
    return {
      current: last.weight,
      totalGain,
      weeklyRate,
      entries: weightLog.length,
    };
  }, [weightLog]);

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
          <Scale size={20} className="text-[#34D399]" />
          <h1 className="text-xl font-bold text-[#E8E8F0]">Body Progress</h1>
        </div>
      </motion.div>

      {/* Stats Row */}
      {stats && (
        <motion.div variants={itemVariants} className="grid grid-cols-3 gap-3">
          <Card>
            <div className="text-center">
              <p className="text-lg font-bold font-mono text-[#34D399]">
                {stats.current} kg
              </p>
              <p className="text-[10px] text-[#8888A0]">Current</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-lg font-bold font-mono text-[#C5F467]">
                +{stats.totalGain} kg
              </p>
              <p className="text-[10px] text-[#8888A0]">Total Gain</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p
                className={`text-lg font-bold font-mono ${
                  stats.weeklyRate >= 0.15 && stats.weeklyRate <= 0.3
                    ? 'text-[#34D399]'
                    : 'text-[#FFD700]'
                }`}
              >
                {stats.weeklyRate} kg/w
              </p>
              <p className="text-[10px] text-[#8888A0]">Weekly Rate</p>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Weight Log Form */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-3">
            Log Weight
          </h3>
          <div className="flex gap-2">
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="flex-1 bg-[#1A1A25] border border-[#2A2A38] rounded-xl px-3 py-2 text-sm text-[#E8E8F0] focus:outline-none focus:border-[#34D399]"
            />
            <input
              type="number"
              step="0.1"
              placeholder="kg"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              className="w-24 bg-[#1A1A25] border border-[#2A2A38] rounded-xl px-3 py-2 text-sm text-[#E8E8F0] focus:outline-none focus:border-[#34D399]"
            />
            <button
              onClick={addWeight}
              className="w-10 h-10 rounded-xl bg-[#34D399] flex items-center justify-center text-[#0A0A0F]"
            >
              <Plus size={18} />
            </button>
          </div>
        </Card>
      </motion.div>

      {/* Weight Chart */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Weight Trend
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34D399" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#34D399" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFD700" stopOpacity={0.08} />
                    <stop offset="100%" stopColor="#FFD700" stopOpacity={0.08} />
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
                  domain={['dataMin - 1', 'dataMax + 1']}
                />
                <Tooltip {...TOOLTIP_STYLE} />
                {/* Target band lines */}
                <Line
                  type="monotone"
                  dataKey="targetLow"
                  stroke="#FFD70060"
                  strokeDasharray="4 4"
                  strokeWidth={1}
                  dot={false}
                  name="Target Low (0.15 kg/w)"
                />
                <Line
                  type="monotone"
                  dataKey="targetHigh"
                  stroke="#FFD70060"
                  strokeDasharray="4 4"
                  strokeWidth={1}
                  dot={false}
                  name="Target High (0.3 kg/w)"
                />
                {/* Actual weight */}
                <Area
                  type="monotone"
                  dataKey="weight"
                  stroke="#34D399"
                  strokeWidth={2}
                  fill="url(#weightGrad)"
                  dot={{ r: 2, fill: '#34D399' }}
                  animationDuration={800}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-[#34D399] rounded" />
              <span className="text-[10px] text-[#8888A0]">Weight</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-[#FFD700] rounded opacity-60" style={{ borderTop: '1px dashed' }} />
              <span className="text-[10px] text-[#8888A0]">Target band</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Body Measurements */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#E8E8F0]">
              Body Measurements (cm)
            </h3>
            <button
              onClick={saveMeasurements}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                saved
                  ? 'bg-[#34D39920] text-[#34D399]'
                  : 'bg-[#1A1A25] text-[#8888A0] border border-[#2A2A38]'
              }`}
            >
              <Save size={14} />
              {saved ? 'Saved!' : 'Save'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { key: 'chest', label: 'Chest' },
                { key: 'waist', label: 'Waist' },
                { key: 'arms', label: 'Arms' },
                { key: 'shoulders', label: 'Shoulders' },
              ] as const
            ).map((field) => (
              <div key={field.key}>
                <label className="text-[10px] text-[#55556A] mb-1 block">
                  {field.label}
                </label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="--"
                  value={measurements[field.key]}
                  onChange={(e) =>
                    setMeasurements((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                  className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-xl px-3 py-2 text-sm text-[#E8E8F0] focus:outline-none focus:border-[#34D399]"
                />
              </div>
            ))}
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
