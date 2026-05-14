import { RatingLevel } from '@prisma/client';

export interface IngredientResult {
  ingredientId: number | null;
  ingredientName: string;
  ratingLevel: RatingLevel;
  description: string;
  concerns: string[];
  isAiGenerated: boolean;
}

export interface AnalysisResult {
  ingredients: IngredientResult[];
  overallScore: number;
  summary: {
    beneficial: number;
    good: number;
    neutral: number;
    caution: number;
    harmful: number;
    dangerous: number;
    total: number;
  };
}
