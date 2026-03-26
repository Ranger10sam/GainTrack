'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Code2, Target } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import Card from '@/components/ui/Card';
import LeetCodeHeatmap, {
  LeetCodeEntry,
} from '@/components/career/LeetCodeHeatmap';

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

const DIFFICULTY_COLORS = ['#34D399', '#FFD700', '#FF6B6B'];
const TOPIC_COLORS = ['#6BC5FF', '#C5F467', '#C59DFF', '#FF6B6B', '#FFD700', '#47D4FF', '#FF9F43', '#34D399'];

const TOPICS = [
  'Arrays',
  'Strings',
  'Trees',
  'Dynamic Programming',
  'Graphs',
  'Two Pointers',
  'Binary Search',
  'Linked Lists',
];

function generateDemoLeetCode(): LeetCodeEntry[] {
  const entries: LeetCodeEntry[] = [];
  const today = new Date();
  const difficulties: ('Easy' | 'Medium' | 'Hard')[] = ['Easy', 'Medium', 'Hard'];

  for (let d = 90; d >= 0; d--) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);

    // Solve 0-2 problems per day
    const count = Math.random() < 0.3 ? 0 : Math.random() < 0.5 ? 1 : 2;
    for (let i = 0; i < count; i++) {
      const diffRand = Math.random();
      const difficulty =
        diffRand < 0.35 ? 'Easy' : diffRand < 0.75 ? 'Medium' : 'Hard';
      const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
      entries.push({
        id: `lc-${d}-${i}`,
        name: `Problem ${entries.length + 1}`,
        difficulty,
        topic,
        solvedIndependently: Math.random() > 0.3,
        timeTaken: difficulty === 'Easy' ? 10 + Math.floor(Math.random() * 15) :
                   difficulty === 'Medium' ? 20 + Math.floor(Math.random() * 25) :
                   35 + Math.floor(Math.random() * 30),
        notes: '',
        date: date.toISOString(),
      });
    }
  }
  return entries;
}

function generateDemoCodingHours(): { week: string; hours: number }[] {
  const data: { week: string; hours: number }[] = [];
  const today = new Date();
  for (let w = 11; w >= 0; w--) {
    const weekDate = new Date(today);
    weekDate.setDate(weekDate.getDate() - w * 7);
    data.push({
      week: weekDate.toISOString().split('T')[0].slice(5),
      hours: 8 + Math.floor(Math.random() * 12),
    });
  }
  return data;
}

interface CareerGoal {
  name: string;
  current: number;
  target: number;
  color: string;
}

const DEMO_GOALS: CareerGoal[] = [
  { name: 'LeetCode Problems', current: 87, target: 150, color: '#6BC5FF' },
  { name: 'System Design', current: 4, target: 10, color: '#C59DFF' },
  { name: 'Projects', current: 2, target: 5, color: '#C5F467' },
  { name: 'Mock Interviews', current: 3, target: 8, color: '#FFD700' },
];

export default function CareerStatsPage() {
  const [entries, setEntries] = useState<LeetCodeEntry[]>([]);
  const [codingHours, setCodingHours] = useState<{ week: string; hours: number }[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('gaintrack_leetcode');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 5) {
          setEntries(parsed);
        } else {
          setEntries(generateDemoLeetCode());
        }
      } else {
        setEntries(generateDemoLeetCode());
      }
    } catch {
      setEntries(generateDemoLeetCode());
    }

    try {
      const raw = localStorage.getItem('gaintrack_coding_hours');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 3) {
          setCodingHours(parsed);
        } else {
          setCodingHours(generateDemoCodingHours());
        }
      } else {
        setCodingHours(generateDemoCodingHours());
      }
    } catch {
      setCodingHours(generateDemoCodingHours());
    }
  }, []);

  // Problems by difficulty
  const difficultyData = useMemo(() => {
    const counts = { Easy: 0, Medium: 0, Hard: 0 };
    entries.forEach((e) => {
      counts[e.difficulty]++;
    });
    return [
      { name: 'Easy', value: counts.Easy, color: '#34D399' },
      { name: 'Medium', value: counts.Medium, color: '#FFD700' },
      { name: 'Hard', value: counts.Hard, color: '#FF6B6B' },
    ];
  }, [entries]);

  // Problems by topic
  const topicData = useMemo(() => {
    const map: Record<string, number> = {};
    entries.forEach((e) => {
      map[e.topic] = (map[e.topic] || 0) + 1;
    });
    return Object.entries(map)
      .sort(([, a], [, b]) => b - a)
      .map(([name, count], i) => ({
        name,
        count,
        fill: TOPIC_COLORS[i % TOPIC_COLORS.length],
      }));
  }, [entries]);

  // Career goal progress
  const goalProgress = useMemo(() => {
    const totalTarget = DEMO_GOALS.reduce((s, g) => s + g.target, 0);
    const totalCurrent = DEMO_GOALS.reduce((s, g) => s + Math.min(g.current, g.target), 0);
    return Math.round((totalCurrent / totalTarget) * 100);
  }, []);

  // Stats
  const stats = useMemo(() => {
    const total = entries.length;
    const independent = entries.filter((e) => e.solvedIndependently).length;
    const avgTime =
      total > 0
        ? Math.round(entries.reduce((s, e) => s + e.timeTaken, 0) / total)
        : 0;
    return { total, independent, avgTime };
  }, [entries]);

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
          <Code2 size={20} className="text-[#6BC5FF]" />
          <h1 className="text-xl font-bold text-[#E8E8F0]">
            Career Analytics
          </h1>
        </div>
      </motion.div>

      {/* Stats Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-3 gap-3">
        <Card>
          <div className="text-center">
            <p className="text-lg font-bold font-mono text-[#6BC5FF]">
              {stats.total}
            </p>
            <p className="text-[10px] text-[#8888A0]">Problems</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-lg font-bold font-mono text-[#34D399]">
              {stats.independent}
            </p>
            <p className="text-[10px] text-[#8888A0]">Independent</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-lg font-bold font-mono text-[#C59DFF]">
              {stats.avgTime}m
            </p>
            <p className="text-[10px] text-[#8888A0]">Avg Time</p>
          </div>
        </Card>
      </motion.div>

      {/* LeetCode Heatmap */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Contribution Heatmap
          </h3>
          <LeetCodeHeatmap entries={entries} />
        </Card>
      </motion.div>

      {/* Problems by Difficulty */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Problems by Difficulty
          </h3>
          <div className="h-52 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={difficultyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  animationDuration={800}
                >
                  {difficultyData.map((entry, idx) => (
                    <Cell key={idx} fill={DIFFICULTY_COLORS[idx]} />
                  ))}
                </Pie>
                <Tooltip {...TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 pr-2">
              {difficultyData.map((d) => (
                <div key={d.name} className="flex items-center gap-2 whitespace-nowrap">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: d.color }}
                  />
                  <span className="text-xs text-[#8888A0]">{d.name}</span>
                  <span className="text-xs font-mono text-[#E8E8F0]">
                    {d.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Problems by Topic */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Problems by Topic
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topicData}
                layout="vertical"
                margin={{ left: 90 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#2A2A38"
                  horizontal={false}
                />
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
                  width={90}
                />
                <Tooltip {...TOOLTIP_STYLE} />
                <Bar
                  dataKey="count"
                  radius={[0, 6, 6, 0]}
                  animationDuration={800}
                >
                  {topicData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      {/* Weekly Coding Hours */}
      <motion.div variants={itemVariants}>
        <Card>
          <h3 className="text-sm font-semibold text-[#E8E8F0] mb-4">
            Weekly Coding Hours
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={codingHours}>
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
                  dataKey="hours"
                  fill="#6BC5FF"
                  radius={[6, 6, 0, 0]}
                  animationDuration={800}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      {/* Career Goals Progress */}
      <motion.div variants={itemVariants}>
        <Card gradient="linear-gradient(135deg, #6BC5FF10, transparent)">
          <div className="flex items-center gap-3 mb-4">
            <Target size={18} className="text-[#6BC5FF]" />
            <h3 className="text-sm font-semibold text-[#E8E8F0]">
              Career Goals Progress
            </h3>
          </div>

          {/* Overall donut */}
          <div className="flex items-center gap-4 mb-4">
            <div className="w-24 h-24 relative">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#1A1A25"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#6BC5FF"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${goalProgress * 2.51} ${251 - goalProgress * 2.51}`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold font-mono text-[#6BC5FF]">
                  {goalProgress}%
                </span>
              </div>
            </div>
            <div className="flex-1 space-y-2">
              <p className="text-sm text-[#E8E8F0]">Overall Progress</p>
              <p className="text-xs text-[#55556A]">
                Across all career milestones
              </p>
            </div>
          </div>

          {/* Individual goals */}
          <div className="space-y-3">
            {DEMO_GOALS.map((goal) => {
              const pct = Math.min(
                Math.round((goal.current / goal.target) * 100),
                100
              );
              return (
                <div key={goal.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-[#8888A0]">{goal.name}</span>
                    <span className="text-xs font-mono text-[#E8E8F0]">
                      {goal.current}/{goal.target}
                    </span>
                  </div>
                  <div className="h-2 bg-[#1A1A25] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: goal.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
