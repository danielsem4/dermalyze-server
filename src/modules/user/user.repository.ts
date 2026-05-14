import prisma from '../../lib/prisma';
import { SkinType } from '@prisma/client';

export const userRepository = {
  async findById(id: number) {
    return prisma.user.findUnique({
      where: { id },
      include: { subscription: true },
    });
  },

  async updateProfile(
    id: number,
    data: {
      name?: string;
      skinType?: SkinType;
      allergies?: string[];
      languagePreference?: string;
    },
  ) {
    return prisma.user.update({ where: { id }, data });
  },

  async getScanHistory(userId: number, page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [scans, total] = await Promise.all([
      prisma.scan.findMany({
        where: { userId },
        include: {
          product: { select: { id: true, name: true, brand: true, imageUrl: true } },
          results: { select: { ingredientName: true, ratingLevel: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.scan.count({ where: { userId } }),
    ]);

    return { scans, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async deleteScan(scanId: number, userId: number) {
    return prisma.scan.deleteMany({ where: { id: scanId, userId } });
  },
};
