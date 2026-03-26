'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Star } from 'lucide-react';

interface PerfectDayBadgeProps {
  isVisible: boolean;
}

export default function PerfectDayBadge({ isVisible }: PerfectDayBadgeProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="flex flex-col items-center gap-2 py-4"
          initial={{ scale: 0, rotate: -45, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          exit={{ scale: 0, rotate: 45, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        >
          <motion.div
            className="relative w-20 h-20 rounded-full flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #FFD700, #FFA500)',
              boxShadow: '0 0 30px rgba(255, 215, 0, 0.5), 0 0 60px rgba(255, 215, 0, 0.25)',
            }}
            animate={{
              boxShadow: [
                '0 0 30px rgba(255, 215, 0, 0.5), 0 0 60px rgba(255, 215, 0, 0.25)',
                '0 0 40px rgba(255, 215, 0, 0.7), 0 0 80px rgba(255, 215, 0, 0.35)',
                '0 0 30px rgba(255, 215, 0, 0.5), 0 0 60px rgba(255, 215, 0, 0.25)',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Star size={36} className="text-white" fill="white" />
          </motion.div>
          <motion.span
            className="text-sm font-bold tracking-widest"
            style={{ color: '#FFD700' }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            PERFECT DAY!
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
