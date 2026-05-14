import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  skinType: z.enum(['OILY', 'DRY', 'COMBINATION', 'SENSITIVE', 'NORMAL']).optional(),
  allergies: z.array(z.string()).optional(),
  languagePreference: z.enum(['en', 'es', 'ru']).optional(),
});
