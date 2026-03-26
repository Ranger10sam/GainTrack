'use client';

import { motion } from 'framer-motion';
import { calculateLevel, getXPForNextLevel } from '@/lib/utils';
import { LEVEL_THRESHOLDS } from '@/types';

interface XPBarProps {
  xp: number;
  level: number;
}

export default function XPBar({ xp, level }: XPBarProps) {
  const { title } = calculateLevel(xp);
  const xpToNext = getXPForNextLevel(xp);
  const isMaxLevel = xpToNext === 0;

  // Calculate progress within current level
  const currentThreshold = LEVEL_THRESHOLDS.find((t) => t.level === level);
  const nextThreshold = LEVEL_THRESHOLDS.find((t) => t.level === level + 1);

  let progress = 100;
  let currentLevelXP = 0;
  let neededXP = 0;

  if (currentThreshold && nextThreshold) {
    const xpInLevel = xp - currentThreshold.xp;
    const totalForLevel = nextThreshold.xp - currentThreshold.xp;
    progress = Math.min(100, Math.round((xpInLevel / totalForLevel) * 100));
    currentLevelXP = xpInLevel;
    neededXP = totalForLevel;
  }

  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-2">
        {/* Level badge */}
        <div className="flex-shrink-0 w-10 h-10 rounded-full border-2 border-[#FFD700] bg-[#1A1A25] flex items-center justify-center">
          <span className="text-sm font-bold font-mono text-[#FFD700]">{level}</span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-semibold font-[family-name:var(--font-space-grotesk)] text-[#E8E8F0]">
              {title}
            </span>
            <span className="text-xs font-mono text-[#8888A0]">
              {isMaxLevel ? 'MAX' : `${currentLevelXP}/${neededXP} XP`}
            </span>
          </div>

          {/* XP progress bar */}
          <div className="h-2.5 rounded-full bg-[#1A1A25] overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#FFD700] to-[#FFA500]"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{
                type: 'spring',
                stiffness: 60,
                damping: 15,
                mass: 1,
              }}
            />
          </div>
        </div>
      </div>

      {!isMaxLevel && (
        <p className="text-[10px] text-[#55556A] text-right">
          {xpToNext} XP to Level {level + 1}
        </p>
      )}
    </div>
  );
}
