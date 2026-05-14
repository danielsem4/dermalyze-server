import { scanRepository } from './scan.repository';
import { productRepository } from '../product/product.repository';
import { analyzeIngredients, parseIngredientText } from '../analysis/analysis.service';
import { extractTextFromImage } from '../../shared/services/googleVision';
import { AppError } from '../../shared/errors/AppError';
import { AnalysisError } from '../../shared/errors/AnalysisError';
import type { AnalysisResult } from '../analysis/analysis.types';

export const scanService = {
  async scanViaOcr(
    imageBuffer: Buffer,
    userId?: number,
    deviceFingerprint?: string,
    language: string = 'en',
  ) {
    let rawText: string;
    try {
      rawText = await extractTextFromImage(imageBuffer);
    } catch (error) {
      throw new AnalysisError('Failed to extract text from image. Please try again or enter ingredients manually.', 'google-vision');
    }

    if (!rawText.trim()) {
      throw new AppError('No text detected in image. Please try a clearer photo.', 400);
    }

    const ingredientNames = parseIngredientText(rawText);
    if (ingredientNames.length === 0) {
      throw new AppError('No ingredients detected. Please try a clearer photo or enter them manually.', 400);
    }

    const analysis = await analyzeIngredients(ingredientNames, language);

    const scan = await scanRepository.create({
      userId: userId || undefined,
      method: 'OCR',
      rawInput: rawText,
      deviceFingerprint,
      language,
      overallScore: analysis.overallScore,
    });

    await scanRepository.createResults(scan.id, analysis.ingredients);

    return { scanId: scan.id, ...analysis };
  },

  async scanViaManual(
    text: string,
    userId?: number,
    deviceFingerprint?: string,
    language: string = 'en',
  ) {
    const ingredientNames = parseIngredientText(text);
    if (ingredientNames.length === 0) {
      throw new AppError('No valid ingredients found in text', 400);
    }

    const analysis = await analyzeIngredients(ingredientNames, language);

    const scan = await scanRepository.create({
      userId: userId || undefined,
      method: 'MANUAL',
      rawInput: text,
      deviceFingerprint,
      language,
      overallScore: analysis.overallScore,
    });

    await scanRepository.createResults(scan.id, analysis.ingredients);

    return { scanId: scan.id, ...analysis };
  },

  async scanViaProduct(
    productId: number,
    userId?: number,
    deviceFingerprint?: string,
    language: string = 'en',
  ) {
    const product = await productRepository.findById(productId);
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    if (product.ingredients.length === 0) {
      throw new AppError('Product has no ingredients listed', 400);
    }

    const ingredientNames = product.ingredients.map((pi) => pi.ingredient.name);
    const analysis = await analyzeIngredients(ingredientNames, language);

    const scan = await scanRepository.create({
      userId: userId || undefined,
      productId,
      method: 'SEARCH',
      deviceFingerprint,
      language,
      overallScore: analysis.overallScore,
    });

    await scanRepository.createResults(scan.id, analysis.ingredients);

    return { scanId: scan.id, product: { id: product.id, name: product.name, brand: product.brand }, ...analysis };
  },

  async getScanById(id: number) {
    const scan = await scanRepository.findById(id);
    if (!scan) {
      throw new AppError('Scan not found', 404);
    }
    return scan;
  },

  async getScanSummary(id: number) {
    const scan = await scanRepository.findById(id);
    if (!scan) {
      throw new AppError('Scan not found', 404);
    }

    const summary = {
      beneficial: scan.results.filter((r) => r.ratingLevel === 'BENEFICIAL').length,
      good: scan.results.filter((r) => r.ratingLevel === 'GOOD').length,
      neutral: scan.results.filter((r) => r.ratingLevel === 'NEUTRAL').length,
      caution: scan.results.filter((r) => r.ratingLevel === 'CAUTION').length,
      harmful: scan.results.filter((r) => r.ratingLevel === 'HARMFUL').length,
      dangerous: scan.results.filter((r) => r.ratingLevel === 'DANGEROUS').length,
      total: scan.results.length,
    };

    return {
      scanId: scan.id,
      overallScore: scan.overallScore,
      method: scan.method,
      createdAt: scan.createdAt,
      product: scan.product ? { id: scan.product.id, name: scan.product.name } : null,
      summary,
    };
  },
};
