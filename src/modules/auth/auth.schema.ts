import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  phoneNumber: z.string().min(7).max(20),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const socialAuthSchema = z.object({
  provider: z.enum(['google', 'apple']),
  token: z.string().min(1),
});

export const verifyEmailSchema = z.object({
  otpToken: z.string().min(1),
  code: z.string().length(6),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  otpToken: z.string().min(1),
  code: z.string().length(6),
  newPassword: z.string().min(6),
});
