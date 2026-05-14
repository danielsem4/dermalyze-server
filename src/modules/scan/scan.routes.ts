import { Router } from 'express';
import { scanController, uploadMiddleware } from './scan.controller';
import { optionalAuth } from '../../shared/middlewares/authenticate';
import { rateLimiter } from '../../shared/middlewares/rateLimiter';
import { validateRequest } from '../../shared/middlewares/validateRequest';
import { manualScanSchema, productScanSchema } from './scan.schema';

const router = Router();

// Scan endpoints — optional auth (anonymous allowed with limits)
router.post('/ocr', optionalAuth, rateLimiter, uploadMiddleware, scanController.scanOcr);
router.post('/manual', optionalAuth, rateLimiter, validateRequest(manualScanSchema), scanController.scanManual);
router.post('/product', optionalAuth, rateLimiter, validateRequest(productScanSchema), scanController.scanProduct);

// Read endpoints
router.get('/:id', optionalAuth, scanController.getScan);
router.get('/:id/summary', optionalAuth, scanController.getScanSummary);

export default router;
