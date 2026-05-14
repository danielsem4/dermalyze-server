import { Router } from 'express';
import { ingredientController } from './ingredient.controller';
import { authenticate } from '../../shared/middlewares/authenticate';
import { authorize } from '../../shared/middlewares/authorize';
import { validateRequest } from '../../shared/middlewares/validateRequest';
import { createIngredientSchema, updateIngredientSchema } from './ingredient.schema';

const router = Router();

router.use(authenticate);

router.get('/search', ingredientController.search);
router.get('/:id', ingredientController.getById);

// Admin only
router.post('/', authorize('ADMIN'), validateRequest(createIngredientSchema), ingredientController.create);
router.patch('/:id', authorize('ADMIN'), validateRequest(updateIngredientSchema), ingredientController.update);
router.delete('/:id', authorize('ADMIN'), ingredientController.delete);

export default router;
