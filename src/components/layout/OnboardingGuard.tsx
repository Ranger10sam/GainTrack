'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const isOnboarded = localStorage.getItem('gaintrack-onboarded') === 'true';
    const isOnboardingPage = pathname === '/onboarding';

    if (!isOnboarded && !isOnboardingPage) {
      router.replace('/onboarding');
      return;
    }

    if (isOnboarded && isOnboardingPage) {
      router.replace('/');
      return;
    }

    setAllowed(true);
    setChecking(false);
  }, [pathname, router]);

  if (checking && !allowed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0A0F]">
        <motion.div
          className="flex flex-col items-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="w-10 h-10 border-3 border-[#C5F467] border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          />
          <span className="text-sm text-[#55556A]">Loading...</span>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
}
