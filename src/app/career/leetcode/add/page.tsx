'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Code2, Save } from 'lucide-react';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import type { LeetCodeEntry } from '@/components/career/LeetCodeHeatmap';

const TOPICS = [
  'Arrays',
  'HashMap',
  'DP',
  'Trees',
  'Graphs',
  'Strings',
  'Stack',
  'Queue',
  'Linked List',
  'Binary Search',
  'Two Pointers',
  'Sliding Window',
  'Backtracking',
  'Greedy',
  'Math',
  'Bit Manipulation',
  'Union Find',
  'Trie',
  'Heap',
  'Graph',
  'Sorting',
  'Other',
];

const DIFFICULTIES: { label: string; color: string; bg: string }[] = [
  { label: 'Easy', color: 'text-green-400', bg: 'bg-green-500/20 border-green-500' },
  { label: 'Medium', color: 'text-yellow-400', bg: 'bg-yellow-500/20 border-yellow-500' },
  { label: 'Hard', color: 'text-red-400', bg: 'bg-red-500/20 border-red-500' },
];

export default function AddLeetCodePage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [topic, setTopic] = useState('Arrays');
  const [solvedIndependently, setSolvedIndependently] = useState(true);
  const [timeTaken, setTimeTaken] = useState(30);
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const entry: LeetCodeEntry = {
      id: Date.now().toString(),
      name: name.trim(),
      difficulty,
      topic,
      solvedIndependently,
      timeTaken,
      notes,
      date: new Date().toISOString(),
    };

    // Save to localStorage
    const stored = localStorage.getItem('leetcode-entries');
    const entries: LeetCodeEntry[] = stored ? JSON.parse(stored) : [];
    entries.push(entry);
    localStorage.setItem('leetcode-entries', JSON.stringify(entries));

    // Add XP
    const xpAmount = difficulty === 'Hard' ? 50 : 20;
    const xpStored = localStorage.getItem('career-xp');
    const currentXP = xpStored ? parseInt(xpStored, 10) : 0;
    localStorage.setItem('career-xp', String(currentXP + xpAmount));

    // Also store XP transaction for display
    const xpTransactions = JSON.parse(localStorage.getItem('career-xp-transactions') || '[]');
    xpTransactions.push({
      id: Date.now().toString(),
      amount: xpAmount,
      reason: `Solved "${name.trim()}" (${difficulty})`,
      date: new Date().toISOString(),
    });
    localStorage.setItem('career-xp-transactions', JSON.stringify(xpTransactions));

    router.push('/career');
  };

  return (
    <motion.div
      className="min-h-screen bg-[#0A0A0F] text-white pb-24 px-4 pt-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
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
          <Code2 className="w-5 h-5 text-[#6BC5FF]" />
          <h1 className="text-xl font-bold">Log LeetCode Problem</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Problem Name */}
        <Card>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Problem Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Two Sum"
            className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-[#6BC5FF] transition-colors"
            required
          />
        </Card>

        {/* Difficulty */}
        <Card>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Difficulty
          </label>
          <div className="flex gap-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.label}
                type="button"
                onClick={() => setDifficulty(d.label as 'Easy' | 'Medium' | 'Hard')}
                className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all ${
                  difficulty === d.label
                    ? `${d.bg} ${d.color} border-current`
                    : 'bg-[#1A1A25] text-gray-500 border-[#2A2A38] hover:border-[#3A3A48]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </Card>

        {/* Topic */}
        <Card>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Topic
          </label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#6BC5FF] transition-colors appearance-none"
          >
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Card>

        {/* Solved Independently */}
        <Card>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">
              Solved Independently?
            </label>
            <button
              type="button"
              onClick={() => setSolvedIndependently(!solvedIndependently)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                solvedIndependently ? 'bg-green-500' : 'bg-[#2A2A38]'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                  solvedIndependently ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </Card>

        {/* Time Taken */}
        <Card>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Time Taken (minutes)
          </label>
          <input
            type="number"
            value={timeTaken}
            onChange={(e) => setTimeTaken(Math.max(1, parseInt(e.target.value, 10) || 1))}
            min={1}
            className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#6BC5FF] transition-colors"
          />
        </Card>

        {/* Notes */}
        <Card>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Notes (optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Key insights, approach used, things to remember..."
            rows={3}
            className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-[#6BC5FF] transition-colors resize-none"
          />
        </Card>

        {/* Submit */}
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 bg-[#6BC5FF] text-black font-semibold py-3 rounded-xl hover:bg-[#8AD3FF] transition-colors active:scale-[0.98]"
        >
          <Save className="w-4 h-4" />
          Save Problem
        </button>

        {/* XP Hint */}
        <p className="text-center text-xs text-gray-500">
          +{difficulty === 'Hard' ? 50 : 20} XP for logging this problem
        </p>
      </form>
    </motion.div>
  );
}
