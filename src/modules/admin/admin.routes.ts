import { Router } from 'express';
import { adminController } from './admin.controller';
import { authenticate } from '../../shared/middlewares/authenticate';
import { authorize } from '../../shared/middlewares/authorize';

const router = Router();

router.use(authenticate);
router.use(authorize('ADMIN'));

router.get('/users', adminController.getUsers);
router.patch('/users/:id', adminController.updateUser);
router.get('/stats', adminController.getStats);

export default router;
