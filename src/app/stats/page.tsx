'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  BarChart3,
  UtensilsCrossed,
  Scale,
  Dumbbell,
  Code2,
  ArrowRight,
} from 'lucide-react';
import Card from '@/components/ui/Card';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 15 },
  },
};

const navCards = [
  {
    title: 'Nutrition Analytics',
    description: 'Calorie trends, macro splits, and meal patterns',
    href: '/stats/nutrition',
    icon: UtensilsCrossed,
    accent: '#C5F467',
    gradient: 'linear-gradient(135deg, #C5F46720, transparent)',
  },
  {
    title: 'Body Progress',
    description: 'Weight tracking, measurements, and body composition',
    href: '/stats/body',
    icon: Scale,
    accent: '#34D399',
    gradient: 'linear-gradient(135deg, #34D39920, transparent)',
  },
  {
    title: 'Workout Analytics',
    description: 'Training frequency, volume, and strength progression',
    href: '/stats/gym',
    icon: Dumbbell,
    accent: '#FF6B6B',
    gradient: 'linear-gradient(135deg, #FF6B6B20, transparent)',
  },
  {
    title: 'Career Analytics',
    description: 'LeetCode stats, coding hours, and goal progress',
    href: '/stats/career',
    icon: Code2,
    accent: '#6BC5FF',
    gradient: 'linear-gradient(135deg, #6BC5FF20, transparent)',
  },
];

export default function StatsPage() {
  return (
    <motion.div
      className="px-4 pt-6 pb-8 space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#C5F46720] flex items-center justify-center">
            <BarChart3 size={22} className="text-[#C5F467]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)] text-[#E8E8F0]">
              Analytics
            </h1>
            <p className="text-xs text-[#8888A0]">
              Deep dive into your progress
            </p>
          </div>
        </div>
      </motion.div>

      {/* Navigation Cards */}
      <div className="grid grid-cols-1 gap-4">
        {navCards.map((card) => (
          <motion.div key={card.href} variants={itemVariants}>
            <Link href={card.href}>
              <Card gradient={card.gradient} className="hover:border-[#3A3A48] transition-colors">
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${card.accent}15` }}
                  >
                    <card.icon size={24} style={{ color: card.accent }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3
                      className="text-base font-semibold"
                      style={{ color: card.accent }}
                    >
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#8888A0] mt-0.5">
                      {card.description}
                    </p>
                  </div>
                  <ArrowRight
                    size={18}
                    className="text-[#55556A] shrink-0"
                  />
                </div>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
