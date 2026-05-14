import { Request, Response } from 'express';
import multer from 'multer';
import { scanService } from './scan.service';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

export const uploadMiddleware = upload.single('image');

export const scanController = {
  async scanOcr(req: Request, res: Response) {
    if (!req.file) {
      res.status(400).json({ message: 'Image file required' });
      return;
    }

    const language = String(req.body.language ?? 'en');
    const userId = req.currentUser?.userId;
    const deviceFingerprint = req.headers['x-device-fingerprint']
      ? String(req.headers['x-device-fingerprint'])
      : undefined;

    const result = await scanService.scanViaOcr(req.file.buffer, userId, deviceFingerprint, language);
    res.status(201).json(result);
  },

  async scanManual(req: Request, res: Response) {
    const { text, language } = req.body;
    const userId = req.currentUser?.userId;
    const deviceFingerprint = req.headers['x-device-fingerprint']
      ? String(req.headers['x-device-fingerprint'])
      : undefined;

    const result = await scanService.scanViaManual(text, userId, deviceFingerprint, language);
    res.status(201).json(result);
  },

  async scanProduct(req: Request, res: Response) {
    const { productId, language } = req.body;
    const userId = req.currentUser?.userId;
    const deviceFingerprint = req.headers['x-device-fingerprint']
      ? String(req.headers['x-device-fingerprint'])
      : undefined;

    const result = await scanService.scanViaProduct(productId, userId, deviceFingerprint, language);
    res.status(201).json(result);
  },

  async getScan(req: Request, res: Response) {
    const scan = await scanService.getScanById(parseInt(String(req.params.id)));
    res.json(scan);
  },

  async getScanSummary(req: Request, res: Response) {
    const summary = await scanService.getScanSummary(parseInt(String(req.params.id)));
    res.json(summary);
  },
};
