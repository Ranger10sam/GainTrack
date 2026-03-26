'use client';

import { Flame } from 'lucide-react';

interface StreakCounterProps {
  streak: number;
  label?: string;
}

function getFlameSize(streak: number): { size: number; className: string } {
  if (streak >= 15) return { size: 32, className: 'animate-pulse text-[#FF4500]' };
  if (streak >= 8) return { size: 28, className: 'text-[#FF6B00]' };
  if (streak >= 4) return { size: 24, className: 'text-[#FFD700]' };
  return { size: 20, className: 'text-[#FFD700]/70' };
}

export default function StreakCounter({ streak, label = 'Day Streak' }: StreakCounterProps) {
  const { size, className } = getFlameSize(streak);

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <Flame size={size} className={className} fill="currentColor" />
        {streak >= 15 && (
          <Flame
            size={size * 0.6}
            className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 text-[#FFD700] opacity-60"
            fill="currentColor"
          />
        )}
      </div>
      <div className="flex flex-col">
        <span className="text-lg font-bold font-mono text-[#FFD700] leading-tight">
          {streak}
        </span>
        <span className="text-[10px] text-[#8888A0] leading-tight">{label}</span>
      </div>
    </div>
  );
}
