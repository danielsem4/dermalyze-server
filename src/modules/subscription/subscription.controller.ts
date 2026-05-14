import { Request, Response } from 'express';
import { subscriptionService } from './subscription.service';
import { AppError } from '../../shared/errors/AppError';

export const subscriptionController = {
  async getStatus(req: Request, res: Response) {
    const result = await subscriptionService.getStatus(req.currentUser!.userId);
    res.json(result);
  },

  async webhook(req: Request, res: Response) {
    // Verify webhook signature
    const secret = process.env.REVENUECAT_WEBHOOK_SECRET;
    const signature = req.headers['authorization'];

    if (secret && signature !== `Bearer ${secret}`) {
      throw new AppError('Invalid webhook signature', 401);
    }

    const event = req.body.event;
    if (!event) {
      throw new AppError('Missing event in webhook body', 400);
    }

    await subscriptionService.handleWebhook(event);
    res.json({ status: 'ok' });
  },
};
