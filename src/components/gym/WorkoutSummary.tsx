'use client';

import { motion } from 'framer-motion';
import { Clock, TrendingUp, Trophy, Utensils, X } from 'lucide-react';
import Link from 'next/link';
import Button from '@/components/ui/Button';

interface WorkoutSummaryProps {
  duration: number;
  totalVolume: number;
  prs: number;
  templateName: string;
  onClose: () => void;
}

export default function WorkoutSummary({
  duration,
  totalVolume,
  prs,
  templateName,
  onClose,
}: WorkoutSummaryProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center px-4"
    >
      <motion.div
        initial={{ scale: 0.8, y: 40, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        className="bg-[#12121A] border border-[#2A2A38] rounded-2xl w-full max-w-sm overflow-hidden"
      >
        {/* Header */}
        <div className="relative px-6 pt-6 pb-4 text-center">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-[#8888A0] hover:text-[#E8E8F0] transition-colors"
          >
            <X size={18} />
          </button>

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 400 }}
            className="w-16 h-16 rounded-full bg-[#C5F467]/10 flex items-center justify-center mx-auto mb-3"
          >
            <Trophy size={28} className="text-[#C5F467]" />
          </motion.div>

          <h2 className="text-xl font-bold font-[family-name:var(--font-space-grotesk)]">
            Great Session! {prs > 0 ? '\uD83C\uDF89' : ''}
          </h2>
          <p className="text-sm text-[#8888A0] mt-1">{templateName}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 px-6 pb-5">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-[#1A1A25] rounded-xl p-3 text-center"
          >
            <Clock size={18} className="text-[#8888A0] mx-auto mb-1" />
            <p className="text-lg font-bold font-mono">{duration}</p>
            <p className="text-[10px] text-[#555570] uppercase">Minutes</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-[#1A1A25] rounded-xl p-3 text-center"
          >
            <TrendingUp size={18} className="text-[#8888A0] mx-auto mb-1" />
            <p className="text-lg font-bold font-mono">{totalVolume.toLocaleString('en-IN')}</p>
            <p className="text-[10px] text-[#555570] uppercase">Volume (kg)</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-[#1A1A25] rounded-xl p-3 text-center"
          >
            <Trophy size={18} className={prs > 0 ? 'text-[#C5F467] mx-auto mb-1' : 'text-[#8888A0] mx-auto mb-1'} />
            <p className="text-lg font-bold font-mono">{prs}</p>
            <p className="text-[10px] text-[#555570] uppercase">PRs</p>
          </motion.div>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 space-y-2">
          <Link href="/meals/add?slot=dinner" className="block">
            <Button fullWidth variant="secondary" className="flex items-center justify-center gap-2">
              <Utensils size={16} />
              Log Post-Workout Nutrition
            </Button>
          </Link>
          <Button fullWidth onClick={onClose}>
            Done
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
