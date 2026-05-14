import { z } from 'zod';

const ratingLevelEnum = z.enum(['BENEFICIAL', 'GOOD', 'NEUTRAL', 'CAUTION', 'HARMFUL', 'DANGEROUS']);

export const createIngredientSchema = z.object({
  name: z.string().min(1),
  ratingLevel: ratingLevelEnum,
  descriptionEn: z.string().default(''),
  descriptionEs: z.string().default(''),
  descriptionRu: z.string().default(''),
  concerns: z.array(z.string()).default([]),
  category: z.string().optional(),
});

export const updateIngredientSchema = z.object({
  name: z.string().min(1).optional(),
  ratingLevel: ratingLevelEnum.optional(),
  descriptionEn: z.string().optional(),
  descriptionEs: z.string().optional(),
  descriptionRu: z.string().optional(),
  concerns: z.array(z.string()).optional(),
  category: z.string().optional(),
});
