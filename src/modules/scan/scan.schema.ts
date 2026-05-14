import { z } from 'zod';

export const manualScanSchema = z.object({
  text: z.string().min(1),
  language: z.enum(['en', 'es', 'ru']).default('en'),
});

export const productScanSchema = z.object({
  productId: z.number().int().positive(),
  language: z.enum(['en', 'es', 'ru']).default('en'),
});
