'use client';

import { Check, X, Clock } from 'lucide-react';
import type { LeetCodeEntry } from './LeetCodeHeatmap';

interface LeetCodeListProps {
  entries: LeetCodeEntry[];
  limit?: number;
}

const difficultyColors: Record<string, string> = {
  Easy: 'bg-green-500/20 text-green-400',
  Medium: 'bg-yellow-500/20 text-yellow-400',
  Hard: 'bg-red-500/20 text-red-400',
};

export default function LeetCodeList({ entries, limit = 5 }: LeetCodeListProps) {
  const sorted = [...entries]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);

  if (sorted.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No problems logged yet.</p>
        <p className="text-sm mt-1">Start tracking your LeetCode progress!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {sorted.map((entry) => (
        <div
          key={entry.id}
          className="flex items-center justify-between bg-[#1A1A25] rounded-xl px-3 py-2.5 gap-3"
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Solved indicator */}
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                entry.solvedIndependently
                  ? 'bg-green-500/20 text-green-400'
                  : 'bg-red-500/20 text-red-400'
              }`}
            >
              {entry.solvedIndependently ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <X className="w-3.5 h-3.5" />
              )}
            </div>

            {/* Problem info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white truncate font-medium">
                {entry.name}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                    difficultyColors[entry.difficulty]
                  }`}
                >
                  {entry.difficulty}
                </span>
                <span className="text-[10px] text-gray-500 bg-[#2A2A38] px-1.5 py-0.5 rounded-full">
                  {entry.topic}
                </span>
              </div>
            </div>
          </div>

          {/* Time */}
          <div className="flex items-center gap-1 text-gray-400 flex-shrink-0">
            <Clock className="w-3 h-3" />
            <span className="text-xs">{entry.timeTaken}m</span>
          </div>
        </div>
      ))}
    </div>
  );
}
