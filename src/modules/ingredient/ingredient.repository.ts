import prisma from '../../lib/prisma';
import { RatingLevel } from '@prisma/client';

export const ingredientRepository = {
  async search(q: string, page: number, limit: number) {
    const skip = (page - 1) * limit;

    const where = q
      ? { name: { contains: q, mode: 'insensitive' as const } }
      : {};

    const [ingredients, total] = await Promise.all([
      prisma.ingredient.findMany({
        where,
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),
      prisma.ingredient.count({ where }),
    ]);

    return { ingredients, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async findById(id: number) {
    return prisma.ingredient.findUnique({ where: { id } });
  },

  async findByName(name: string) {
    return prisma.ingredient.findUnique({ where: { name } });
  },

  async findManyByNames(names: string[]) {
    return prisma.ingredient.findMany({
      where: { name: { in: names, mode: 'insensitive' } },
    });
  },

  async create(data: {
    name: string;
    ratingLevel: RatingLevel;
    descriptionEn?: string;
    descriptionEs?: string;
    descriptionRu?: string;
    concerns?: string[];
    category?: string;
    isAiGenerated?: boolean;
  }) {
    return prisma.ingredient.create({ data });
  },

  async update(id: number, data: Record<string, unknown>) {
    return prisma.ingredient.update({ where: { id }, data });
  },

  async delete(id: number) {
    return prisma.ingredient.delete({ where: { id } });
  },
};
