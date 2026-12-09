'use client';

import { useEffect } from 'react';

export default function LoginError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Login page error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="font-display font-semibold text-h2 text-ivory mb-4">
          Bir hata oluştu
        </h1>
        <p className="text-muted mb-6">
          Giriş sayfası yüklenirken bir sorun oluştu.
        </p>
        <button
          onClick={reset}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary-light transition-colors"
        >
          Tekrar Dene
        </button>
      </div>
    </div>
  );
}