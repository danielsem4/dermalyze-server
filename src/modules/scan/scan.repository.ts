import prisma from '../../lib/prisma';
import { ScanMethod, RatingLevel } from '@prisma/client';

export const scanRepository = {
  async create(data: {
    userId?: number;
    productId?: number;
    method: ScanMethod;
    rawInput?: string;
    deviceFingerprint?: string;
    language?: string;
    overallScore?: number;
  }) {
    return prisma.scan.create({ data });
  },

  async createResults(
    scanId: number,
    results: Array<{
      ingredientId: number | null;
      ingredientName: string;
      ratingLevel: RatingLevel;
      description: string;
      concerns: string[];
    }>,
  ) {
    return prisma.scanResult.createMany({
      data: results.map((r) => ({
        scanId,
        ingredientId: r.ingredientId,
        ingredientName: r.ingredientName,
        ratingLevel: r.ratingLevel,
        description: r.description,
        concerns: r.concerns,
      })),
    });
  },

  async findById(id: number) {
    return prisma.scan.findUnique({
      where: { id },
      include: {
        product: true,
        results: {
          include: { ingredient: true },
          orderBy: { id: 'asc' },
        },
      },
    });
  },
};
