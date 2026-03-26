'use client';

import { motion } from 'framer-motion';

interface ProgressBarProps {
  value: number;
  color?: string;
  label?: string;
  current?: string;
  target?: string;
  showLabel?: boolean;
}

export default function ProgressBar({
  value,
  color = 'bg-accent-nutrition',
  label,
  current,
  target,
  showLabel = true,
}: ProgressBarProps) {
  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div className="w-full">
      {showLabel && (label || current || target) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <span className="text-xs text-[#8888A0]">{label}</span>
          )}
          {(current || target) && (
            <span className="text-xs font-mono text-[#8888A0]">
              {current}
              {target && `/${target}`}
            </span>
          )}
        </div>
      )}
      <div className="h-2.5 rounded-full bg-[#1A1A25] overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${clampedValue}%` }}
          transition={{
            type: 'spring' as const,
            stiffness: 60,
            damping: 15,
            mass: 1,
          }}
        />
      </div>
    </div>
  );
}
