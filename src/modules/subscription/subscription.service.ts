import prisma from '../../lib/prisma';
import { AppError } from '../../shared/errors/AppError';

const FREE_MONTHLY_LIMIT = 10;

export const subscriptionService = {
  async getStatus(userId: number) {
    const subscription = await prisma.subscription.findUnique({ where: { userId } });

    if (!subscription) {
      throw new AppError('Subscription not found', 404);
    }

    // Calculate remaining scans for free users
    let remainingScans: number | null = null;

    if (subscription.plan === 'FREE') {
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const usage = await prisma.usageLimit.findUnique({ where: { userId } });

      if (!usage || usage.periodStart < monthStart) {
        remainingScans = FREE_MONTHLY_LIMIT;
      } else {
        remainingScans = Math.max(0, FREE_MONTHLY_LIMIT - usage.scanCount);
      }
    }

    return {
      plan: subscription.plan,
      status: subscription.status,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      remainingScans,
    };
  },

  async handleWebhook(event: RevenueCatEvent) {
    const { app_user_id, type } = event;
    const userId = parseInt(app_user_id);

    if (isNaN(userId)) {
      throw new AppError('Invalid user ID in webhook', 400);
    }

    switch (type) {
      case 'INITIAL_PURCHASE':
      case 'RENEWAL':
        await prisma.subscription.upsert({
          where: { userId },
          update: {
            plan: 'PREMIUM',
            status: 'ACTIVE',
            revenuecatId: event.id,
            currentPeriodStart: new Date(event.period_start),
            currentPeriodEnd: new Date(event.period_end),
          },
          create: {
            userId,
            plan: 'PREMIUM',
            status: 'ACTIVE',
            revenuecatId: event.id,
            currentPeriodStart: new Date(event.period_start),
            currentPeriodEnd: new Date(event.period_end),
          },
        });
        break;

      case 'CANCELLATION':
        await prisma.subscription.update({
          where: { userId },
          data: { status: 'CANCELLED' },
        });
        break;

      case 'EXPIRATION':
        await prisma.subscription.update({
          where: { userId },
          data: { plan: 'FREE', status: 'EXPIRED' },
        });
        break;
    }
  },
};

interface RevenueCatEvent {
  id: string;
  type: 'INITIAL_PURCHASE' | 'RENEWAL' | 'CANCELLATION' | 'EXPIRATION';
  app_user_id: string;
  period_start: string;
  period_end: string;
}
