import { Request, Response } from 'express';
import { recommendationService } from './recommendation.service';

export const recommendationController = {
  async getForScan(req: Request, res: Response) {
    const scanId = parseInt(String(req.params.scanId));
    const language = String(req.query.language ?? 'en');
    const result = await recommendationService.getForScan(scanId, language);
    res.json(result);
  },

  async getForIngredient(req: Request, res: Response) {
    const ingredientId = parseInt(String(req.params.ingredientId));
    const language = String(req.query.language ?? 'en');
    const result = await recommendationService.getForIngredient(ingredientId, language);
    res.json(result);
  },
};
