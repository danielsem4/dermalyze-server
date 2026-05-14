import { RatingLevel } from '@prisma/client';
import { ingredientRepository } from './ingredient.repository';
import { AppError } from '../../shared/errors/AppError';

export const ingredientService = {
  async search(q: string = '', page: number = 1, limit: number = 20) {
    return ingredientRepository.search(q, page, limit);
  },

  async getById(id: number) {
    const ingredient = await ingredientRepository.findById(id);
    if (!ingredient) {
      throw new AppError('Ingredient not found', 404);
    }
    return ingredient;
  },

  async create(data: {
    name: string;
    ratingLevel: RatingLevel;
    descriptionEn?: string;
    descriptionEs?: string;
    descriptionRu?: string;
    concerns?: string[];
    category?: string;
  }) {
    const existing = await ingredientRepository.findByName(data.name);
    if (existing) {
      throw new AppError('Ingredient already exists', 409);
    }
    return ingredientRepository.create(data);
  },

  async update(id: number, data: Record<string, unknown>) {
    const ingredient = await ingredientRepository.findById(id);
    if (!ingredient) {
      throw new AppError('Ingredient not found', 404);
    }
    return ingredientRepository.update(id, data);
  },

  async delete(id: number) {
    const ingredient = await ingredientRepository.findById(id);
    if (!ingredient) {
      throw new AppError('Ingredient not found', 404);
    }
    return ingredientRepository.delete(id);
  },
};
