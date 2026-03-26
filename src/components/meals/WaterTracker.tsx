'use client';

import { motion } from 'framer-motion';
import { Droplets } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

const GLASS_ML = 250;
const TOTAL_GLASSES = 13; // 13 * 250 = 3250ml ~ 3.2L target

export default function WaterTracker() {
  const { todayData, addWaterLog, user } = useAppStore();
  const totalWaterMl = todayData.totalWaterMl;
  const filledGlasses = Math.floor(totalWaterMl / GLASS_ML);
  const targetMl = user?.target_water_ml ?? 3200;

  const handleTapGlass = (index: number) => {
    // If tapping a glass beyond what's filled, fill the next glass
    if (index >= filledGlasses) {
      addWaterLog({
        id: crypto.randomUUID(),
        user_id: user?.id ?? '',
        date: new Date().toISOString().split('T')[0],
        amount_ml: GLASS_ML,
        logged_at: new Date().toISOString(),
      });
    }
  };

  const totalLiters = (totalWaterMl / 1000).toFixed(1);
  const targetLiters = (targetMl / 1000).toFixed(1);

  return (
    <div className="bg-[#12121A] border border-[#2A2A38] rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Droplets size={18} className="text-[#47D4FF]" />
          <span className="text-sm font-medium text-[#E8E8F0]">Water</span>
        </div>
        <span className="text-sm font-mono text-[#47D4FF]">
          {totalLiters}L / {targetLiters}L
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 rounded-full bg-[#1A1A25] overflow-hidden mb-4">
        <motion.div
          className="h-full rounded-full bg-[#47D4FF]"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, (totalWaterMl / targetMl) * 100)}%` }}
          transition={{ type: 'spring', stiffness: 60, damping: 15 }}
        />
      </div>

      {/* Glass grid */}
      <div className="flex flex-wrap gap-2 justify-center">
        {Array.from({ length: TOTAL_GLASSES }, (_, i) => {
          const isFilled = i < filledGlasses;

          return (
            <motion.button
              key={i}
              whileTap={{ scale: 0.85 }}
              onClick={() => handleTapGlass(i)}
              className="relative w-8 h-10 flex items-center justify-center"
            >
              {/* Glass outline */}
              <svg
                viewBox="0 0 24 30"
                className="w-full h-full"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Glass shape */}
                <path
                  d="M4 2h16l-2 26H6L4 2z"
                  stroke={isFilled ? '#47D4FF' : '#2A2A38'}
                  strokeWidth="1.5"
                  fill={isFilled ? '#47D4FF20' : 'transparent'}
                />
                {/* Water fill */}
                {isFilled && (
                  <motion.path
                    d="M5.5 8h13l-1.5 18H7L5.5 8z"
                    fill="#47D4FF"
                    initial={{ opacity: 0, scaleY: 0 }}
                    animate={{ opacity: 0.6, scaleY: 1 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    style={{ transformOrigin: 'bottom' }}
                  />
                )}
              </svg>

              {/* Fill animation overlay */}
              {isFilled && (
                <motion.div
                  className="absolute inset-0 rounded bg-[#47D4FF]"
                  initial={{ opacity: 0.3 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Quick add */}
      <p className="text-center text-[10px] text-[#5A5A72] mt-3">
        Tap a glass to add {GLASS_ML}ml
      </p>
    </div>
  );
}
