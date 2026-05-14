import { Router } from 'express';
import { recommendationController } from './recommendation.controller';
import { authenticate } from '../../shared/middlewares/authenticate';

const router = Router();

router.use(authenticate);

router.get('/for-scan/:scanId', recommendationController.getForScan);
router.get('/for-ingredient/:ingredientId', recommendationController.getForIngredient);

export default router;
