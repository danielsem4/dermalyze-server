import prisma from '../../lib/prisma';
import { Role } from '@prisma/client';
import { AppError } from '../../shared/errors/AppError';

export const adminService = {
  async getUsers(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          skinType: true,
          isActive: true,
          isEmailVerified: true,
          createdAt: true,
          subscription: { select: { plan: true, status: true } },
          _count: { select: { scans: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.user.count(),
    ]);

    return { users, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async updateUser(id: number, data: { role?: Role; isActive?: boolean }) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    });
  },

  async getStats() {
    const [
      totalUsers,
      totalScans,
      premiumUsers,
      totalProducts,
      totalIngredients,
      scansByMethod,
      recentScans,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.scan.count(),
      prisma.subscription.count({ where: { plan: 'PREMIUM', status: 'ACTIVE' } }),
      prisma.product.count(),
      prisma.ingredient.count(),
      prisma.scan.groupBy({ by: ['method'], _count: true }),
      prisma.scan.count({
        where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
      }),
    ]);

    return {
      totalUsers,
      totalScans,
      premiumUsers,
      totalProducts,
      totalIngredients,
      scansLast7Days: recentScans,
      scansByMethod: scansByMethod.map((s) => ({ method: s.method, count: s._count })),
    };
  },
};
