'use client';

import { useMemo } from 'react';

export interface LeetCodeEntry {
  id: string;
  name: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  solvedIndependently: boolean;
  timeTaken: number;
  notes: string;
  date: string; // ISO date string
}

interface LeetCodeHeatmapProps {
  entries: LeetCodeEntry[];
}

const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];
const WEEKS = 12;
const DAYS = 7;

function getColor(count: number): string {
  if (count === 0) return '#1A1A25';
  if (count === 1) return '#2E5A7E';
  return '#6BC5FF';
}

export default function LeetCodeHeatmap({ entries }: LeetCodeHeatmapProps) {
  const grid = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Build a map of date -> count
    const countMap: Record<string, number> = {};
    entries.forEach((entry) => {
      const dateKey = entry.date.split('T')[0];
      countMap[dateKey] = (countMap[dateKey] || 0) + 1;
    });

    // Build grid: 12 weeks x 7 days
    // We go backwards from today
    const totalDays = WEEKS * DAYS;
    const dayOfWeek = today.getDay(); // 0=Sun, 6=Sat
    // Offset so that the last cell is today
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - (totalDays - 1) - dayOfWeek);

    const weeks: { date: string; count: number }[][] = [];
    let currentDate = new Date(startDate);

    for (let w = 0; w < WEEKS + 1; w++) {
      const week: { date: string; count: number }[] = [];
      for (let d = 0; d < DAYS; d++) {
        const dateKey = currentDate.toISOString().split('T')[0];
        const isAfterToday = currentDate > today;
        week.push({
          date: dateKey,
          count: isAfterToday ? -1 : (countMap[dateKey] || 0),
        });
        currentDate.setDate(currentDate.getDate() + 1);
      }
      weeks.push(week);
    }

    // Trim to last 12 full weeks + partial current week
    return weeks.slice(-WEEKS);
  }, [entries]);

  return (
    <div className="w-full">
      <div className="flex gap-1">
        {/* Day labels */}
        <div className="flex flex-col gap-1 mr-1">
          {DAY_LABELS.map((label, i) => (
            <div
              key={i}
              className="text-[10px] text-gray-500 h-[14px] flex items-center leading-none"
            >
              {label}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div className="flex gap-1 flex-1 overflow-x-auto">
          {grid.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((day, di) => (
                <div
                  key={`${wi}-${di}`}
                  className="w-[14px] h-[14px] rounded-sm transition-colors"
                  style={{
                    backgroundColor:
                      day.count === -1 ? 'transparent' : getColor(day.count),
                  }}
                  title={
                    day.count >= 0
                      ? `${day.date}: ${day.count} problem${day.count !== 1 ? 's' : ''}`
                      : ''
                  }
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
        <span>Less</span>
        {[0, 1, 2].map((level) => (
          <div
            key={level}
            className="w-[14px] h-[14px] rounded-sm"
            style={{ backgroundColor: getColor(level) }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
