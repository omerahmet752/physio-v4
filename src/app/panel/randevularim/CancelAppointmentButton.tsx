'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui';
import { cancelAppointment, type CancelAppointmentState } from '@/app/actions/appointments';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface CancelAppointmentButtonProps {
  appointmentId: string;
}

const initialState: CancelAppointmentState = { success: false };

export function CancelAppointmentButton({ appointmentId }: CancelAppointmentButtonProps) {
  const [state, formAction, isPending] = useActionState(cancelAppointment, initialState);

  return (
    <form action={formAction}>
      <input type="hidden" name="appointmentId" value={appointmentId} />
      <Button
        variant="outline"
        size="sm"
        type="submit"
        disabled={isPending || state.success}
        loading={isPending}
        className={state.success ? 'bg-success/10 border-success text-success' : ''}
      >
        {isPending ? 'İptal ediliyor...' : state.success ? 'İptal edildi' : 'İptal Et'}
      </Button>
      {state.success && (
        <span className="text-xs text-success mt-1 flex items-center gap-1">
          <CheckCircle className="h-3 w-3" aria-hidden="true" />
          Randevu iptal edildi
        </span>
      )}
      {state.error && (
        <span className="text-xs text-danger mt-1 flex items-center gap-1" role="alert">
          <AlertCircle className="h-3 w-3" aria-hidden="true" />
          {state.error}
        </span>
      )}
    </form>
  );
}