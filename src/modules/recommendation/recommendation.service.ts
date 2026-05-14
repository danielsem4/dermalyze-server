import { recommendationRepository } from './recommendation.repository';
import { ingredientRepository } from '../ingredient/ingredient.repository';
import { scanRepository } from '../scan/scan.repository';
import { generateAlternativeSuggestions } from '../../shared/services/claude';
import { AppError } from '../../shared/errors/AppError';

export const recommendationService = {
  async getForScan(scanId: number, language: string = 'en') {
    const scan = await scanRepository.findById(scanId);
    if (!scan) {
      throw new AppError('Scan not found', 404);
    }

    const { alternatives, flaggedIngredients } = await recommendationRepository.getAlternativesForScan(scanId);

    // For flagged ingredients without curated alternatives, get AI suggestions
    const ingredientIdsWithAlternatives = new Set(alternatives.map((a) => a.ingredientId));
    const needsAiSuggestion = flaggedIngredients.filter(
      (fi) => fi.ingredientId && !ingredientIdsWithAlternatives.has(fi.ingredientId),
    );

    const aiSuggestions: Array<{ ingredientName: string; suggestion: string }> = [];

    for (const fi of needsAiSuggestion) {
      try {
        const suggestion = await generateAlternativeSuggestions(
          fi.ingredientName,
          scan.product?.category ?? null,
          language,
        );
        aiSuggestions.push({ ingredientName: fi.ingredientName, suggestion });
      } catch {
        // Skip failed AI suggestions
      }
    }

    return {
      curatedAlternatives: alternatives.map((a) => ({
        forIngredient: a.ingredient.name,
        product: { id: a.product.id, name: a.product.name, brand: a.product.brand },
        reason: a.reason,
      })),
      aiSuggestions,
      flaggedIngredients: flaggedIngredients.map((fi) => ({
        name: fi.ingredientName,
        ratingLevel: fi.ratingLevel,
      })),
    };
  },

  async getForIngredient(ingredientId: number, language: string = 'en') {
    const ingredient = await ingredientRepository.findById(ingredientId);
    if (!ingredient) {
      throw new AppError('Ingredient not found', 404);
    }

    const alternatives = await recommendationRepository.getAlternativesForIngredient(ingredientId);

    let aiSuggestion: string | null = null;
    if (alternatives.length === 0) {
      try {
        aiSuggestion = await generateAlternativeSuggestions(ingredient.name, null, language);
      } catch {
        // Skip failed AI suggestion
      }
    }

    return {
      ingredient: { id: ingredient.id, name: ingredient.name, ratingLevel: ingredient.ratingLevel },
      curatedAlternatives: alternatives.map((a) => ({
        product: { id: a.product.id, name: a.product.name, brand: a.product.brand },
        reason: a.reason,
      })),
      aiSuggestion,
    };
  },
};
