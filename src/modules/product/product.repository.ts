import prisma from '../../lib/prisma';

export const productRepository = {
  async search(params: { q?: string; barcode?: string; category?: string; page: number; limit: number }) {
    const { q, barcode, category, page, limit } = params;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (barcode) {
      where.barcode = barcode;
    } else if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { brand: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = category;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          ingredients: {
            include: { ingredient: true },
            orderBy: { orderIndex: 'asc' },
          },
        },
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return { products, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async findById(id: number) {
    return prisma.product.findUnique({
      where: { id },
      include: {
        ingredients: {
          include: { ingredient: true },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });
  },

  async create(data: {
    name: string;
    brand?: string;
    barcode?: string;
    category?: string;
    imageUrl?: string;
  }) {
    return prisma.product.create({ data });
  },

  async update(id: number, data: Record<string, unknown>) {
    return prisma.product.update({ where: { id }, data });
  },

  async delete(id: number) {
    return prisma.product.delete({ where: { id } });
  },

  async linkIngredients(productId: number, ingredientIds: number[]) {
    const data = ingredientIds.map((ingredientId, index) => ({
      productId,
      ingredientId,
      orderIndex: index,
    }));

    await prisma.productIngredient.createMany({ data, skipDuplicates: true });
  },
};
