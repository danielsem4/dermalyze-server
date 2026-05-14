import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1),
  brand: z.string().optional(),
  barcode: z.string().optional(),
  category: z.string().optional(),
  imageUrl: z.string().url().optional(),
  ingredientIds: z.array(z.number()).optional(),
});

export const updateProductSchema = z.object({
  name: z.string().min(1).optional(),
  brand: z.string().optional(),
  barcode: z.string().optional(),
  category: z.string().optional(),
  imageUrl: z.string().url().optional(),
  isVerified: z.boolean().optional(),
});

export const searchProductSchema = z.object({
  q: z.string().optional(),
  barcode: z.string().optional(),
  category: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
});
