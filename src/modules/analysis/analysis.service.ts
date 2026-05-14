import { RatingLevel } from '@prisma/client';
import { ingredientRepository } from '../ingredient/ingredient.repository';
import { analyzeIngredientWithAI } from '../../shared/services/claude';
import { getIngredientDescription } from '../../shared/utils/i18n';
import { AnalysisError } from '../../shared/errors/AnalysisError';
import type { IngredientResult, AnalysisResult } from './analysis.types';

const RATING_SCORES: Record<RatingLevel, number> = {
  BENEFICIAL: 10,
  GOOD: 8,
  NEUTRAL: 5,
  CAUTION: 3,
  HARMFUL: 1,
  DANGEROUS: 0,
};

export function parseIngredientText(rawText: string): string[] {
  // Ingredient lists are typically comma-separated
  // Handle common OCR artifacts and formatting
  return rawText
    .replace(/\n/g, ', ')
    .replace(/\s*[•·●]\s*/g, ', ')
    .replace(/\s*[/|]\s*/g, ', ')
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name.length > 1)
    .map((name) => {
      // Remove common prefixes like "Ingredients:" or "INCI:"
      return name.replace(/^(ingredients|inci|composition)\s*:\s*/i, '');
    })
    .filter((name) => name.length > 0);
}

export async function analyzeIngredients(
  ingredientNames: string[],
  language: string = 'en',
): Promise<AnalysisResult> {
  const results: IngredientResult[] = [];

  // Batch lookup known ingredients
  const knownIngredients = await ingredientRepository.findManyByNames(ingredientNames);
  const knownMap = new Map(knownIngredients.map((i) => [i.name.toLowerCase(), i]));

  for (const name of ingredientNames) {
    const known = knownMap.get(name.toLowerCase());

    if (known) {
      results.push({
        ingredientId: known.id,
        ingredientName: known.name,
        ratingLevel: known.ratingLevel,
        description: getIngredientDescription(known, language),
        concerns: known.concerns,
        isAiGenerated: false,
      });
    } else {
      // AI fallback
      try {
        const aiResult = await analyzeIngredientWithAI(name, language);

        // Save to DB for future lookups
        const saved = await ingredientRepository.create({
          name: aiResult.name || name,
          ratingLevel: aiResult.ratingLevel as RatingLevel,
          descriptionEn: language === 'en' ? aiResult.description : '',
          descriptionEs: language === 'es' ? aiResult.description : '',
          descriptionRu: language === 'ru' ? aiResult.description : '',
          concerns: aiResult.concerns,
          isAiGenerated: true,
        }).catch(() => null); // If name conflict, just use the AI result

        results.push({
          ingredientId: saved?.id ?? null,
          ingredientName: aiResult.name || name,
          ratingLevel: aiResult.ratingLevel as RatingLevel,
          description: aiResult.description,
          concerns: aiResult.concerns,
          isAiGenerated: true,
        });
      } catch (error) {
        // Graceful degradation — include ingredient with unknown rating
        results.push({
          ingredientId: null,
          ingredientName: name,
          ratingLevel: 'NEUTRAL',
          description: 'Analysis unavailable for this ingredient',
          concerns: [],
          isAiGenerated: false,
        });
      }
    }
  }

  // Calculate overall score
  const totalScore = results.reduce((sum, r) => sum + RATING_SCORES[r.ratingLevel], 0);
  const overallScore = results.length > 0 ? Math.round((totalScore / (results.length * 10)) * 100) / 10 : 0;

  // Build summary
  const summary = {
    beneficial: results.filter((r) => r.ratingLevel === 'BENEFICIAL').length,
    good: results.filter((r) => r.ratingLevel === 'GOOD').length,
    neutral: results.filter((r) => r.ratingLevel === 'NEUTRAL').length,
    caution: results.filter((r) => r.ratingLevel === 'CAUTION').length,
    harmful: results.filter((r) => r.ratingLevel === 'HARMFUL').length,
    dangerous: results.filter((r) => r.ratingLevel === 'DANGEROUS').length,
    total: results.length,
  };

  return { ingredients: results, overallScore, summary };
}
