import { Request, Response } from 'express';
import { userService } from './user.service';

export const userController = {
  async updateProfile(req: Request, res: Response) {
    const user = await userService.updateProfile(req.currentUser!.userId, req.body);
    res.json(user);
  },

  async getScanHistory(req: Request, res: Response) {
    const page = parseInt(String(req.query.page ?? '1'));
    const limit = parseInt(String(req.query.limit ?? '20'));
    const result = await userService.getScanHistory(req.currentUser!.userId, page, limit);
    res.json(result);
  },

  async deleteScan(req: Request, res: Response) {
    const scanId = parseInt(String(req.params.id));
    await userService.deleteScan(scanId, req.currentUser!.userId);
    res.json({ message: 'Scan deleted' });
  },
};
