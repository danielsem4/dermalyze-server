import { Request, Response } from 'express';
import { authService } from './auth.service';
import { setAuthCookie, clearAuthCookie } from '../../shared/utils/cookie';

export const authController = {
  async register(req: Request, res: Response) {
    const { email, password, name, phoneNumber } = req.body;
    const result = await authService.register(email, password, name, phoneNumber);
    res.status(201).json(result);
  },

  async login(req: Request, res: Response) {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    setAuthCookie(res, result.token);
    res.json(result);
  },

  async socialAuth(req: Request, res: Response) {
    const { provider, token } = req.body;
    const result = await authService.socialAuth(provider, token);
    setAuthCookie(res, result.token);
    res.json(result);
  },

  async verifyEmail(req: Request, res: Response) {
    const { otpToken, code } = req.body;
    const result = await authService.verifyEmail(otpToken, code);
    setAuthCookie(res, result.token);
    res.json(result);
  },

  async forgotPassword(req: Request, res: Response) {
    const { email } = req.body;
    const result = await authService.forgotPassword(email);
    res.json(result);
  },

  async resetPassword(req: Request, res: Response) {
    const { otpToken, code, newPassword } = req.body;
    const result = await authService.resetPassword(otpToken, code, newPassword);
    res.json(result);
  },

  async getMe(req: Request, res: Response) {
    const user = await authService.getMe(req.currentUser!.userId);
    res.json(user);
  },

  async updateProfile(req: Request, res: Response) {
    const user = await authService.updateProfile(req.currentUser!.userId, req.body);
    res.json(user);
  },

  async logout(_req: Request, res: Response) {
    clearAuthCookie(res);
    res.json({ message: 'Logged out successfully' });
  },
};
