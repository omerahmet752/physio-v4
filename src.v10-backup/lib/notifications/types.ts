import { NotificationType, NotificationChannel as PrismaNotificationChannel, NotificationPriority, NotificationStatus } from '@prisma/client';

export type NotificationChannel = PrismaNotificationChannel;

export interface NotificationPayload {
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  userId?: string | null; // null/undefined = broadcast to admins/therapists
  priority?: NotificationPriority;
  channels?: NotificationChannel[];
  scheduledFor?: Date;
  maxRetries?: number;
}

export interface NotificationResult {
  success: boolean;
  notificationId?: string;
  error?: string;
}

export interface ChannelHandler {
  send(notification: NotificationWithRelations): Promise<ChannelResult>;
}

export interface ChannelResult {
  success: boolean;
  externalId?: string;
  error?: string;
}

export interface NotificationWithRelations {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  data: Record<string, any> | null;
  userId: string | null;
  priority: NotificationPriority;
  channels: NotificationChannel[];
  status: NotificationStatus;
  scheduledFor: Date | null;
  sentAt: Date | null;
  failedAt: Date | null;
  failureReason: string | null;
  retryCount: number;
  maxRetries: number;
  createdAt: Date;
  updatedAt: Date;
  user?: {
    id: string;
    name: string | null;
    email: string | null;
    phone: string | null;
    role: string;
  } | null;
}