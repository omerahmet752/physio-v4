import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { headers } from 'next/headers';

/**
 * Admin role check - only ADMIN can access
 */
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    redirect('/giris?callbackUrl=/panel/admin');
  }
  if (session.user.role !== 'ADMIN') {
    redirect('/panel');
  }
  return session;
}

/**
 * Therapist or Admin role check
 */
export async function requireTherapistOrAdmin() {
  const session = await auth();
  if (!session?.user) {
    redirect('/giris?callbackUrl=/panel/admin');
  }
  if (!['THERAPIST', 'ADMIN'].includes(session.user.role)) {
    redirect('/panel');
  }
  return session;
}

/**
 * Audit log action
 */
export async function createAuditLog(data: {
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  oldData?: Record<string, unknown>;
  newData?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
}) {
  try {
    const headersList = await headers();
    const ip = headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
               headersList.get('x-real-ip') ||
               'unknown';
    const userAgent = headersList.get('user-agent') || 'unknown';

    await prisma.auditLog.create({
      data: {
        userId: data.userId,
        action: data.action,
        entity: data.entity,
        entityId: data.entityId,
        oldData: data.oldData ? JSON.parse(JSON.stringify(data.oldData)) : null,
        newData: data.newData ? JSON.parse(JSON.stringify(data.newData)) : null,
        ip,
        userAgent,
      },
    });
  } catch (error) {
    console.error('Audit log creation failed:', error);
  }
}

/**
 * Get user's IP from request headers
 */
export async function getClientIp(): Promise<string> {
  const headersList = await headers();
  return headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
         headersList.get('x-real-ip') ||
         'unknown';
}

/**
 * Get user agent from request headers
 */
export async function getUserAgent(): Promise<string> {
  const headersList = await headers();
  return headersList.get('user-agent') || 'unknown';
}

/**
 * Check if user has permission
 */
export function hasPermission(userRole: string, requiredRoles: string[]): boolean {
  return requiredRoles.includes(userRole);
}

/**
 * Role hierarchy: ADMIN > THERAPIST > PATIENT
 */
export const ROLE_HIERARCHY = {
  ADMIN: 3,
  THERAPIST: 2,
  PATIENT: 1,
} as const;

export function hasRoleAtLeast(userRole: string, minimumRole: keyof typeof ROLE_HIERARCHY): boolean {
  return (ROLE_HIERARCHY[userRole as keyof typeof ROLE_HIERARCHY] ?? 0) >= ROLE_HIERARCHY[minimumRole];
}
