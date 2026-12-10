'use client';

import { useState } from 'react';
import { Plus, Send } from 'lucide-react';
import { SendNotificationModal } from './SendNotificationModal';

export function SendNotificationClientWrapper() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2 bg-champagne text-deep-forest rounded-xl font-medium hover:bg-champagne-light transition-colors whitespace-nowrap min-w-[44px] min-h-[44px]"
        aria-label="Yeni bildirim gönder"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Bildirim Gönder</span>
      </button>
      <SendNotificationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          // Page will refresh via router, but for now just close
          window.location.reload();
        }}
      />
    </>
  );
}