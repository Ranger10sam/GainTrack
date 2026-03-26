'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export interface CareerGoal {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  targetDate: string;
  status: 'todo' | 'in-progress' | 'done';
}

interface KanbanPreviewProps {
  goals: CareerGoal[];
}

const columns: { key: CareerGoal['status']; label: string }[] = [
  { key: 'todo', label: 'TODO' },
  { key: 'in-progress', label: 'IN PROGRESS' },
  { key: 'done', label: 'DONE' },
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

export default function KanbanPreview({ goals }: KanbanPreviewProps) {
  return (
    <div>
      <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
        {columns.map((col) => {
          const colGoals = goals
            .filter((g) => g.status === col.key)
            .slice(0, 3);

          return (
            <div
              key={col.key}
              className="flex-shrink-0 w-[200px] bg-[#1A1A25] rounded-xl p-3"
            >
              <h4 className="text-xs font-semibold text-gray-400 mb-2 tracking-wider">
                {col.label}
                <span className="ml-1.5 text-gray-600">
                  ({goals.filter((g) => g.status === col.key).length})
                </span>
              </h4>

              <div className="space-y-2">
                {colGoals.length === 0 ? (
                  <p className="text-xs text-gray-600 py-2 text-center">
                    No goals
                  </p>
                ) : (
                  colGoals.map((goal) => (
                    <div
                      key={goal.id}
                      className={`bg-[#12121A] rounded-lg p-2.5 border-l-2 ${priorityBorder[goal.priority]}`}
                    >
                      <p className="text-xs text-white font-medium truncate">
                        {goal.title}
                      </p>
                      <div className="flex items-center justify-between mt-1.5">
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full ${priorityBadge[goal.priority]}`}
                        >
                          {goal.priority}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {new Date(goal.targetDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Link
        href="/career/goals"
        className="flex items-center justify-center gap-1.5 text-sm text-[#6BC5FF] mt-3 hover:underline"
      >
        View Full Board
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
