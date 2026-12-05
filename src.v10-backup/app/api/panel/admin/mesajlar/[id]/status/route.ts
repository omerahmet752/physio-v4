import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createAuditLog } from '@/lib/admin';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  }

  const { id } = await params;
  const formData = await request.formData();
  const status = formData.get('status') as string;

  const validStatuses = ['NEW', 'READ', 'IN_PROGRESS', 'REPLIED', 'ARCHIVED'];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Geçersiz durum' }, { status: 400 });
  }

  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) {
    return NextResponse.json({ error: 'Mesaj bulunamadı' }, { status: 404 });
  }

  await prisma.contactMessage.update({
    where: { id },
    data: { status: status as any, read: status !== 'NEW', repliedAt: status === 'REPLIED' ? new Date() : null },
  });

  await createAuditLog({
    userId: session.user.id,
    action: 'MESSAGE_STATUS_CHANGE',
    entity: 'ContactMessage',
    entityId: id,
    oldData: { status: message.status },
    newData: { status },
  });

  return NextResponse.redirect(new URL(`/panel/admin/mesajlar/${id}`, request.url));
}
