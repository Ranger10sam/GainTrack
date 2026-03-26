'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

export default function ProteinGapAlert() {
  const todayData = useAppStore((s) => s.todayData);
  const user = useAppStore((s) => s.user);
  const [currentHour, setCurrentHour] = useState<number>(() => new Date().getHours());

  useEffect(() => {
    // Update the hour every minute to handle time transitions
    const interval = setInterval(() => {
      setCurrentHour(new Date().getHours());
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  const isEvening = currentHour >= 17 && currentHour < 20;
  const hasEveningSnack = todayData.meals.some(
    (m) => m.meal_slot === 'evening_snack'
  );

  if (!isEvening || hasEveningSnack) {
    return null;
  }

  const proteinTarget = user?.target_protein ?? 135;
  const proteinCurrent = todayData.totalProtein;
  const proteinGap = Math.max(0, proteinTarget - proteinCurrent);

  if (proteinGap <= 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{
        opacity: 1,
        scale: 1,
      }}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        className="relative rounded-2xl p-4 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #FF4500 0%, #FF6B00 50%, #FFD700 100%)',
        }}
        animate={{
          boxShadow: [
            '0 0 20px rgba(255, 69, 0, 0.3)',
            '0 0 30px rgba(255, 69, 0, 0.5)',
            '0 0 20px rgba(255, 69, 0, 0.3)',
          ],
        }}
        transition={{
          boxShadow: {
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
      >
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={18} className="text-[#0A0A0F]" />
            <span className="text-sm font-bold font-[family-name:var(--font-space-grotesk)] text-[#0A0A0F] uppercase tracking-wider">
              Protein Gap Alert
            </span>
          </div>

          <p className="text-sm text-[#0A0A0F]/80 mb-3">
            You&apos;re at <span className="font-bold text-[#0A0A0F]">{Math.round(proteinCurrent)}g</span> protein.
            You need <span className="font-bold text-[#0A0A0F]">{Math.round(proteinGap)}g</span> more to hit your target.
            An evening shake can bridge this gap!
          </p>

          <Link
            href="/meals/add?slot=evening_snack"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A0A0F] text-[#FFD700] text-sm font-semibold hover:bg-[#12121A] transition-colors"
          >
            Log Laziness Fix Now
            <ArrowRight size={14} />
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}
