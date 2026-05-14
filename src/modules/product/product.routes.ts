import { Router } from 'express';
import { productController } from './product.controller';
import { authenticate } from '../../shared/middlewares/authenticate';
import { authorize } from '../../shared/middlewares/authorize';
import { validateRequest } from '../../shared/middlewares/validateRequest';
import { createProductSchema, updateProductSchema } from './product.schema';

const router = Router();

router.use(authenticate);

router.get('/search', productController.search);
router.get('/:id', productController.getById);

// Admin only
router.post('/', authorize('ADMIN'), validateRequest(createProductSchema), productController.create);
router.patch('/:id', authorize('ADMIN'), validateRequest(updateProductSchema), productController.update);
router.delete('/:id', authorize('ADMIN'), productController.delete);

export default router;
