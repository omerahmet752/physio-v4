import { processNotificationQueue } from '@/lib/notifications/service';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await processNotificationQueue();
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('Notification cron error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}