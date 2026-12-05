import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createAuditLog } from '@/lib/admin';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  }

  const formData = await request.formData();
  const updates: Record<string, { value: string; type: string }> = {};

  for (const [key, value] of formData.entries()) {
    if (key.startsWith('_')) continue;
    const strValue = typeof value === 'string' ? value : '';
    const type = strValue === 'on' || strValue === 'true' || strValue === 'false' ? 'BOOLEAN' :
                 !isNaN(Number(strValue)) && strValue !== '' ? 'NUMBER' :
                 (strValue.startsWith('{') || strValue.startsWith('[')) ? 'JSON' : 'STRING';
    updates[key] = { value: type === 'BOOLEAN' ? (strValue === 'on' || strValue === 'true').toString() : strValue, type };
  }

  await Promise.all(
    Object.entries(updates).map(async ([key, { value, type }]) => {
      const existing = await prisma.setting.findUnique({ where: { key } });
      const oldValue = existing?.value;
      
      await prisma.setting.upsert({
        where: { key },
        update: { value, type: type as any },
        create: { key, value, type: type as any, description: key, isPublic: false, isSecret: type === 'STRING' && (key.includes('secret') || key.includes('password') || key.includes('key')) },
      });

      await createAuditLog({
        userId: session.user.id,
        action: 'SETTING_UPDATE',
        entity: 'Setting',
        entityId: key,
        oldData: { value: oldValue },
        newData: { value, type },
      });

      return key;
    })
  );

  return NextResponse.redirect(new URL('/panel/admin/ayarlar?saved=1', request.url));
}
