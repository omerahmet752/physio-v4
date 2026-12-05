import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const medicalInfoSchema = z.object({
  conditions: z.array(z.string()).default([]),
  medications: z.array(z.string()).default([]),
  allergies: z.array(z.string()).default([]),
  surgeries: z.array(z.string()).default([]),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
    }

    const body = await request.json();
    const result = medicalInfoSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Geçersiz veri', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;

    const medicalInfo = await prisma.medicalInfo.upsert({
      where: { userId: session.user.id },
      update: data,
      create: {
        userId: session.user.id,
        ...data,
      },
    });

    return NextResponse.json({
      success: true,
      medicalInfo,
    });
  } catch (error) {
    console.error('Medical info error:', error);
    return NextResponse.json(
      { error: 'Sunucu hatası' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
    }

    const medicalInfo = await prisma.medicalInfo.findUnique({
      where: { userId: session.user.id },
    });

    return NextResponse.json({
      medicalInfo: medicalInfo || {
        conditions: [],
        medications: [],
        allergies: [],
        surgeries: [],
        emergencyContact: null,
        emergencyPhone: null,
      },
    });
  } catch (error) {
    console.error('Get medical info error:', error);
    return NextResponse.json(
      { error: 'Sunucu hatası' },
      { status: 500 }
    );
  }
}