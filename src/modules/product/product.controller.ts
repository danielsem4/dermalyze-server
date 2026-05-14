import { Request, Response } from 'express';
import { productService } from './product.service';

export const productController = {
  async search(req: Request, res: Response) {
    const q = req.query.q ? String(req.query.q) : undefined;
    const barcode = req.query.barcode ? String(req.query.barcode) : undefined;
    const category = req.query.category ? String(req.query.category) : undefined;
    const page = parseInt(String(req.query.page ?? '1'));
    const limit = parseInt(String(req.query.limit ?? '20'));
    const result = await productService.search({ q, barcode, category, page, limit });
    res.json(result);
  },

  async getById(req: Request, res: Response) {
    const product = await productService.getById(parseInt(String(req.params.id)));
    res.json(product);
  },

  async create(req: Request, res: Response) {
    const product = await productService.create(req.body);
    res.status(201).json(product);
  },

  async update(req: Request, res: Response) {
    const product = await productService.update(parseInt(String(req.params.id)), req.body);
    res.json(product);
  },

  async delete(req: Request, res: Response) {
    await productService.delete(parseInt(String(req.params.id)));
    res.json({ message: 'Product deleted' });
  },
};
