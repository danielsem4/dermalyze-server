import { Router } from 'express';
import { userController } from './user.controller';
import { authenticate } from '../../shared/middlewares/authenticate';
import { validateRequest } from '../../shared/middlewares/validateRequest';
import { updateProfileSchema } from './user.schema';

const router = Router();

router.use(authenticate);

router.patch('/profile', validateRequest(updateProfileSchema), userController.updateProfile);
router.get('/scan-history', userController.getScanHistory);
router.delete('/scan-history/:id', userController.deleteScan);

export default router;
