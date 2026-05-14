import { productRepository } from './product.repository';
import { AppError } from '../../shared/errors/AppError';

export const productService = {
  async search(params: { q?: string; barcode?: string; category?: string; page: number; limit: number }) {
    return productRepository.search(params);
  },

  async getById(id: number) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  },

  async create(data: {
    name: string;
    brand?: string;
    barcode?: string;
    category?: string;
    imageUrl?: string;
    ingredientIds?: number[];
  }) {
    const { ingredientIds, ...productData } = data;
    const product = await productRepository.create(productData);

    if (ingredientIds?.length) {
      await productRepository.linkIngredients(product.id, ingredientIds);
    }

    return productRepository.findById(product.id);
  },

  async update(id: number, data: Record<string, unknown>) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return productRepository.update(id, data);
  },

  async delete(id: number) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return productRepository.delete(id);
  },
};
