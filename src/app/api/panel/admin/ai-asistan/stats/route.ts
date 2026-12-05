import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * AI Asistan kullanım istatistikleri.
 * Token usage, conversation counts, latency, success rates, etc.
 */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 403 });
    }

    // Get current config for limits
    const configSetting = await prisma.setting.findUnique({
      where: { key: 'ai_assistant_config' },
    });

    let config: any = {};
    if (configSetting) {
      try {
        config = JSON.parse(configSetting.value);
      } catch {
        config = {};
      }
    }

    const now = new Date();
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get all AI assistant logs from last 30 days
    const logs = await prisma.auditLog.findMany({
      where: {
        entity: 'ai_assistant',
        createdAt: { gte: last30Days },
      },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });

    // Calculate basic stats
    const totalRequests = logs.length;
    const last7DaysRequests = logs.filter(l => l.createdAt >= last7Days).length;

    // Group by action
    const actionCounts = logs.reduce((acc, log) => {
      acc[log.action] = (acc[log.action] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Error count
    const errors = logs.filter(l =>
      l.action === 'error' ||
      l.action === 'api_error' ||
      l.action === 'streaming_error' ||
      l.action === 'rate_limit_global_exceeded' ||
      l.action === 'rate_limit_session_exceeded'
    ).length;
    const successCount = totalRequests - errors;
    const successRate = totalRequests > 0 ? ((successCount / totalRequests) * 100).toFixed(1) : '100.0';
    const failureRate = totalRequests > 0 ? ((errors / totalRequests) * 100).toFixed(1) : '0.0';

    // Unique users (by IP)
    const uniqueIps = new Set(logs.map(l => l.ip).filter(Boolean)).size;

    // Latency stats from chat_complete logs
    const latencyLogs = logs.filter(l =>
      l.action === 'chat_complete' &&
      l.newData &&
      typeof l.newData === 'object' &&
      'latency' in l.newData
    );
    const latencies = latencyLogs.map(l => (l.newData as any).latency).filter((v): v is number => typeof v === 'number');
    const avgLatency = latencies.length > 0 ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : 0;
    const p95Latency = latencies.length > 0 ? latencies.sort((a, b) => a - b)[Math.floor(latencies.length * 0.95)] : 0;

    // Token usage estimates (from chat_complete logs with token info)
    const tokenLogs = logs.filter(l =>
      l.action === 'chat_complete' &&
      l.newData &&
      typeof l.newData === 'object' &&
      'tokens' in l.newData
    );
    const totalTokens = tokenLogs.reduce((sum, l) => sum + ((l.newData as any).tokens || 0), 0);
    const estimatedTokens = totalTokens > 0 ? totalTokens : tokenLogs.length * 500; // fallback estimate

    // Daily breakdown for chart
    const dailyCounts = logs.reduce((acc, log) => {
      const date = log.createdAt.toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const dailyChart = Array.from({ length: 30 }, (_, i) => {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      return { date, count: dailyCounts[date] || 0 };
    }).reverse();

    // Appointment flow stats
    const appointmentFlow = {
      slot_queries: actionCounts.slot_query || actionCounts.get_available_appointments || 0,
      prepare_requests: actionCounts.prepare_appointment_request || 0,
      appointments_created: actionCounts.create_appointment_request || 0,
      human_handoffs: actionCounts.request_human_assistance || 0,
    };

    // Error breakdown
    const errorBreakdown = logs
      .filter(l =>
        l.action === 'error' ||
        l.action === 'api_error' ||
        l.action === 'streaming_error' ||
        l.action === 'rate_limit_global_exceeded' ||
        l.action === 'rate_limit_session_exceeded'
      )
      .reduce((acc, log) => {
        const key = log.action;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    // Token usage for current day/month (from chat_complete logs)
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const todayTokenLogs = logs.filter(l =>
      l.action === 'chat_complete' &&
      l.createdAt >= todayStart &&
      l.newData &&
      typeof l.newData === 'object' &&
      'tokens' in l.newData
    );
    const dailyTokens = todayTokenLogs.reduce((sum, l) => sum + ((l.newData as any).tokens || 500), 0);

    const monthlyTokenLogs = logs.filter(l =>
      l.action === 'chat_complete' &&
      l.createdAt >= monthStart &&
      l.newData &&
      typeof l.newData === 'object' &&
      'tokens' in l.newData
    );
    const monthlyTokens = monthlyTokenLogs.reduce((sum, l) => sum + ((l.newData as any).tokens || 500), 0);

    // Conversation counts (unique sessions per day/month)
    const todaySessions = new Set(logs.filter(l => l.createdAt >= todayStart).map(l => l.entityId).filter(Boolean)).size;
    const monthlySessions = new Set(logs.filter(l => l.createdAt >= monthStart).map(l => l.entityId).filter(Boolean)).size;

    // Limits from config
    const dailyTokenLimit = config.dailyTokenLimit || 50000;
    const monthlyTokenLimit = config.monthlyTokenLimit || 1000000;
    const dailyConversationLimit = config.dailyConversationLimit || 100;
    const monthlyConversationLimit = config.monthlyConversationLimit || 2000;

    // Model info
    const modelInfo = {
      model: config.model || process.env.NVIDIA_MODEL || 'meta/llama-3.1-70b-instruct',
      baseUrl: config.baseUrl || process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1',
      enabled: config.enabled ?? (process.env.AI_ASSISTANT_ENABLED === 'true'),
    };

    return NextResponse.json({
      totalRequests,
      last7DaysRequests,
      uniqueIps,
      errors,
      successRate: Number(successRate),
      failureRate: Number(failureRate),
      avgLatencyMs: avgLatency,
      p95LatencyMs: p95Latency,
      estimatedTokens,
      actionCounts,
      appointmentFlow,
      dailyChart,
      errorBreakdown,
      modelInfo,
      rateLimit: {
        enabled: true,
        maxPerMinute: 30,
        globalDailyLimit: 500,
        maxConcurrent: 3,
        maxTokensPerRequest: 2048,
        timeoutSeconds: 30,
      },
      tokenUsage: {
        daily: dailyTokens,
        monthly: monthlyTokens,
        dailyLimit: dailyTokenLimit,
        monthlyLimit: monthlyTokenLimit,
        dailyPercent: dailyTokenLimit > 0 ? (dailyTokens / dailyTokenLimit) * 100 : 0,
        monthlyPercent: monthlyTokenLimit > 0 ? (monthlyTokens / monthlyTokenLimit) * 100 : 0,
      },
      conversationUsage: {
        daily: todaySessions,
        monthly: monthlySessions,
        dailyLimit: dailyConversationLimit,
        monthlyLimit: monthlyConversationLimit,
        dailyPercent: dailyConversationLimit > 0 ? (todaySessions / dailyConversationLimit) * 100 : 0,
        monthlyPercent: monthlyConversationLimit > 0 ? (monthlySessions / monthlyConversationLimit) * 100 : 0,
      },
    });
  } catch (error) {
    console.error('AI Asistan istatistik hatası:', error);
    return NextResponse.json(
      { error: 'İstatistikler alınamadı' },
      { status: 500 }
    );
  }
}