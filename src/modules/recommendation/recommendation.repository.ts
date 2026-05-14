import prisma from '../../lib/prisma';

export const recommendationRepository = {
  async getAlternativesForIngredient(ingredientId: number) {
    return prisma.alternativeProduct.findMany({
      where: { ingredientId },
      include: {
        product: true,
        ingredient: { select: { name: true, ratingLevel: true } },
      },
    });
  },

  async getAlternativesForScan(scanId: number) {
    // Get all harmful/dangerous/caution ingredients from scan results
    const scanResults = await prisma.scanResult.findMany({
      where: {
        scanId,
        ratingLevel: { in: ['CAUTION', 'HARMFUL', 'DANGEROUS'] },
        ingredientId: { not: null },
      },
      select: { ingredientId: true, ingredientName: true, ratingLevel: true },
    });

    const ingredientIds = scanResults
      .map((r) => r.ingredientId)
      .filter((id): id is number => id !== null);

    if (ingredientIds.length === 0) {
      return { alternatives: [], flaggedIngredients: [] };
    }

    const alternatives = await prisma.alternativeProduct.findMany({
      where: { ingredientId: { in: ingredientIds } },
      include: {
        product: true,
        ingredient: { select: { name: true, ratingLevel: true } },
      },
    });

    return { alternatives, flaggedIngredients: scanResults };
  },
};
