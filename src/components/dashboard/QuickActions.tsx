'use client';

import Link from 'next/link';
import { Dumbbell, UtensilsCrossed, BarChart3 } from 'lucide-react';
import Card from '@/components/ui/Card';

const actions = [
  {
    label: 'Log Workout',
    href: '/gym',
    icon: Dumbbell,
    gradient: 'linear-gradient(135deg, #FF6B6B 0%, #FF4500 100%)',
  },
  {
    label: 'Log Meal',
    href: '/meals/add',
    icon: UtensilsCrossed,
    gradient: 'linear-gradient(135deg, #C5F467 0%, #8BC34A 100%)',
  },
  {
    label: 'Stats',
    href: '/stats',
    icon: BarChart3,
    gradient: 'linear-gradient(135deg, #6BC5FF 0%, #4A9FD4 100%)',
  },
];

export default function QuickActions() {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider">
        Quick Actions
      </h2>

      <div className="grid grid-cols-3 gap-3">
        {actions.map((action) => (
          <Link key={action.label} href={action.href}>
            <Card gradient={action.gradient} className="text-center py-5">
              <action.icon size={24} className="mx-auto mb-2 text-[#E8E8F0]" />
              <span className="text-xs font-medium text-[#E8E8F0]">
                {action.label}
              </span>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
