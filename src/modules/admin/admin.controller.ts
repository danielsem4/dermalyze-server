import { Request, Response } from 'express';
import { adminService } from './admin.service';

export const adminController = {
  async getUsers(req: Request, res: Response) {
    const page = parseInt(String(req.query.page ?? '1'));
    const limit = parseInt(String(req.query.limit ?? '20'));
    const result = await adminService.getUsers(page, limit);
    res.json(result);
  },

  async updateUser(req: Request, res: Response) {
    const userId = parseInt(String(req.params.id));
    const user = await adminService.updateUser(userId, req.body);
    res.json(user);
  },

  async getStats(_req: Request, res: Response) {
    const stats = await adminService.getStats();
    res.json(stats);
  },
};
