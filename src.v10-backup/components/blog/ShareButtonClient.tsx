'use client';

import dynamic from 'next/dynamic';

export const ShareButtonClient = dynamic(
  () => import('./ShareButton').then((mod) => mod.ShareButton),
  {
    ssr: false,
    loading: () => <span className="w-10 h-10" aria-hidden="true" />,
  }
);