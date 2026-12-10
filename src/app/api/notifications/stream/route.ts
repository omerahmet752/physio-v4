import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Create a ReadableStream for Server-Sent Events
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        // Send initial connection message
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'connected' })}\n\n`));

        // Track the last notification ID we've sent
        let lastNotificationId: string | null = null;

        // Function to check for new notifications
        const checkNotifications = async () => {
          try {
            const where: any = {
              userId: session.user.id,
            };

            if (lastNotificationId) {
              where.id = { gt: lastNotificationId };
            }

            const notifications = await prisma.notification.findMany({
              where,
              orderBy: { createdAt: 'asc' },
              take: 50,
            });

            for (const notification of notifications) {
              controller.enqueue(encoder.encode(
                `data: ${JSON.stringify({
                  type: 'notification',
                  notification: {
                    id: notification.id,
                    type: notification.type,
                    title: notification.title,
                    message: notification.message,
                    timestamp: notification.createdAt.getTime(),
                    read: notification.isRead,
                    data: notification.data,
                  }
                })}\n\n`
              ));
              lastNotificationId = notification.id;
            }

            // Send heartbeat every 30 seconds
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'heartbeat' })}\n\n`));
          } catch (error) {
            console.error('SSE notification check error:', error);
          }
        };

        // Initial check
        await checkNotifications();

        // Poll every 10 seconds for new notifications
        const interval = setInterval(checkNotifications, 10000);

        // Handle client disconnect
        request.signal.addEventListener('abort', () => {
          clearInterval(interval);
          controller.close();
        });
      },
    });

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (error) {
    console.error('SSE connection error:', error);
    return NextResponse.json({ error: 'Failed to establish SSE connection' }, { status: 500 });
  }
}