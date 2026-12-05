import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

async function verifyWebhook(request: NextRequest): Promise<boolean> {
  const whatsappConfig = await prisma.integration.findUnique({ where: { key: 'whatsapp' } });
  if (!whatsappConfig?.secrets) return false;

  const secrets = JSON.parse(JSON.stringify(whatsappConfig.secrets)) as Record<string, any>;
  const config = whatsappConfig.config ? (JSON.parse(JSON.stringify(whatsappConfig.config)) as Record<string, any>) : {};
  const verifyToken = secrets.webhookVerifyToken || config.webhookVerifyToken;

  if (!verifyToken) return false;

  const signature = request.headers.get('x-hub-signature-256');
  if (!signature) return false;

  const body = await request.text();
  const expectedSignature = 'sha256=' + crypto
    .createHmac('sha256', verifyToken)
    .update(body)
    .digest('hex');

  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
}

async function handleMessage(message: any, metadata: any): Promise<void> {
  const phoneNumber = message.from;
  const messageId = message.id;
  const timestamp = message.timestamp;
  const type = message.type;

  let content = '';
  if (type === 'text') {
    content = message.text?.body || '';
  } else if (type === 'interactive') {
    content = message.interactive?.button_reply?.title || message.interactive?.list_reply?.title || '';
  }

  console.log(`WhatsApp message from ${phoneNumber}: ${content}`);

  const user = await prisma.user.findFirst({ where: { phone: phoneNumber } });

  if (user) {
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: 'CONTACT_MESSAGE',
        title: 'WhatsApp Mesajı',
        message: content,
        data: { phoneNumber, messageId, timestamp, type },
        priority: 'NORMAL',
        channels: ['PANEL'],
        status: 'DELIVERED',
        sentAt: new Date(),
      },
    });
  }
}

async function handleStatus(status: any): Promise<void> {
  console.log('WhatsApp status update:', status);
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  const whatsappConfig = await prisma.integration.findUnique({ where: { key: 'whatsapp' } });
  const secrets = whatsappConfig?.secrets ? (JSON.parse(JSON.stringify(whatsappConfig.secrets)) as Record<string, any>) : {};
  const config = whatsappConfig?.config ? (JSON.parse(JSON.stringify(whatsappConfig.config)) as Record<string, any>) : {};
  const verifyToken = secrets.webhookVerifyToken || config.webhookVerifyToken;

  if (mode === 'subscribe' && token === verifyToken) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

export async function POST(request: NextRequest) {
  const verified = await verifyWebhook(request);
  if (!verified) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  try {
    const body = await request.json();

    if (body.object === 'whatsapp_business_account') {
      for (const entry of body.entry || []) {
        for (const change of entry.changes || []) {
          if (change.field === 'messages') {
            const value = change.value;

            if (value.messages) {
              for (const message of value.messages) {
                await handleMessage(message, value.metadata);
              }
            }

            if (value.statuses) {
              for (const status of value.statuses) {
                await handleStatus(status);
              }
            }
          }
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('WhatsApp webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}