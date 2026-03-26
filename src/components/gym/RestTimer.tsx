'use client';

import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

interface RestTimerProps {
  seconds: number;
  isRunning: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export default function RestTimer({ seconds, isRunning, onComplete, onSkip }: RestTimerProps) {
  const [remaining, setRemaining] = useState(seconds);
  const totalRef = useRef(seconds);

  useEffect(() => {
    totalRef.current = seconds;
    setRemaining(seconds);
  }, [seconds]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, onComplete]);

  if (!isRunning) return null;

  const progress = remaining / totalRef.current;
  const circumference = 2 * Math.PI * 50;
  const strokeDashoffset = circumference * (1 - progress);

  const minutes = Math.floor(remaining / 60);
  const secs = remaining % 60;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center"
    >
      <div className="flex flex-col items-center gap-6">
        <p className="text-sm text-[#8888A0] uppercase tracking-wider font-semibold">Rest Timer</p>

        {/* Circular progress */}
        <div className="relative w-40 h-40">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            {/* Background ring */}
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#1A1A25"
              strokeWidth="6"
            />
            {/* Progress ring */}
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#C5F467"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-linear"
            />
          </svg>
          {/* Time text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl font-mono font-bold text-[#E8E8F0]">
              {minutes}:{secs.toString().padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Skip button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onSkip}
          className="px-6 py-2.5 rounded-xl bg-[#1A1A25] border border-[#2A2A38] text-sm text-[#8888A0] hover:text-[#E8E8F0] transition-colors"
        >
          Skip Rest
        </motion.button>
      </div>
    </motion.div>
  );
}
