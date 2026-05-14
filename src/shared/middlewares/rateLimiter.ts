import { Request, Response, NextFunction } from 'express';
import prisma from '../../lib/prisma';
import { AppError } from '../errors/AppError';

const ANONYMOUS_LIMIT = 3;
const FREE_MONTHLY_LIMIT = 10;

export const rateLimiter = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  const userId = req.currentUser?.userId;

  // Premium users — unlimited
  if (userId) {
    const subscription = await prisma.subscription.findUnique({ where: { userId } });
    if (subscription?.plan === 'PREMIUM' && subscription.status === 'ACTIVE') {
      next();
      return;
    }
  }

  const now = new Date();

  if (userId) {
    // Free registered user — 10 scans per month
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    let usage = await prisma.usageLimit.findUnique({ where: { userId } });

    if (!usage || usage.periodStart < monthStart) {
      usage = await prisma.usageLimit.upsert({
        where: { userId },
        update: { scanCount: 0, periodStart: monthStart, periodEnd: monthEnd },
        create: { userId, scanCount: 0, periodStart: monthStart, periodEnd: monthEnd },
      });
    }

    if (usage.scanCount >= FREE_MONTHLY_LIMIT) {
      throw new AppError('Monthly scan limit reached. Upgrade to Premium for unlimited scans.', 429);
    }

    await prisma.usageLimit.update({
      where: { userId },
      data: { scanCount: { increment: 1 } },
    });
  } else {
    // Anonymous — 3 total scans by device fingerprint
    const fingerprint = req.headers['x-device-fingerprint'] as string;
    if (!fingerprint) {
      throw new AppError('Device fingerprint required for anonymous scans', 400);
    }

    let usage = await prisma.usageLimit.findUnique({ where: { deviceFingerprint: fingerprint } });

    if (!usage) {
      const farFuture = new Date('2099-12-31');
      usage = await prisma.usageLimit.create({
        data: { deviceFingerprint: fingerprint, scanCount: 0, periodStart: now, periodEnd: farFuture },
      });
    }

    if (usage.scanCount >= ANONYMOUS_LIMIT) {
      throw new AppError('Free scan limit reached. Create an account for more scans.', 429);
    }

    await prisma.usageLimit.update({
      where: { deviceFingerprint: fingerprint },
      data: { scanCount: { increment: 1 } },
    });
  }

  next();
};
