'use client';

import { SessionProvider } from 'next-auth/react';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { MotionConfig } from 'framer-motion';
import { ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <SessionProvider>
        <MotionConfig reducedMotion="user">
          {children}
        </MotionConfig>
      </SessionProvider>
    </ThemeProvider>
  );
}