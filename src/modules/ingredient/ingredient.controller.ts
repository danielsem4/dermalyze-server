import { Request, Response } from 'express';
import { ingredientService } from './ingredient.service';

export const ingredientController = {
  async search(req: Request, res: Response) {
    const q = String(req.query.q ?? '');
    const page = parseInt(String(req.query.page ?? '1'));
    const limit = parseInt(String(req.query.limit ?? '20'));
    const result = await ingredientService.search(q, page, limit);
    res.json(result);
  },

  async getById(req: Request, res: Response) {
    const ingredient = await ingredientService.getById(parseInt(String(req.params.id)));
    res.json(ingredient);
  },

  async create(req: Request, res: Response) {
    const ingredient = await ingredientService.create(req.body);
    res.status(201).json(ingredient);
  },

  async update(req: Request, res: Response) {
    const ingredient = await ingredientService.update(parseInt(String(req.params.id)), req.body);
    res.json(ingredient);
  },

  async delete(req: Request, res: Response) {
    await ingredientService.delete(parseInt(String(req.params.id)));
    res.json({ message: 'Ingredient deleted' });
  },
};
