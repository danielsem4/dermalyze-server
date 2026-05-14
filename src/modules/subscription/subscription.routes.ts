import { Router } from 'express';
import { subscriptionController } from './subscription.controller';
import { authenticate } from '../../shared/middlewares/authenticate';

const router = Router();

router.get('/status', authenticate, subscriptionController.getStatus);
router.post('/webhook', subscriptionController.webhook);

export default router;
