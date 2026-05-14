import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { authRepository } from './auth.repository';
import { AppError } from '../../shared/errors/AppError';
import { sendOtpEmail, sendWelcomeEmail } from '../../shared/services/email';

const SALT_ROUNDS = 10;
const JWT_EXPIRY = '8h';
const OTP_EXPIRY_MINUTES = 5;

function generateOtp(): string {
  return crypto.randomInt(100000, 999999).toString();
}

function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

function signJwt(userId: number, role: string): string {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET!, { expiresIn: JWT_EXPIRY });
}

export const authService = {
  async register(email: string, password: string, name: string, phoneNumber: string) {
    const existing = await authRepository.findUserByEmail(email);
    if (existing) {
      throw new AppError('Email already registered', 409);
    }

    const existingPhone = await authRepository.findUserByPhoneNumber(phoneNumber);
    if (existingPhone) {
      throw new AppError('Phone number already registered', 409);
    }

    const hashPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await authRepository.createUser({ email, name, phoneNumber, hashPassword });

    // Create free subscription
    await authRepository.createSubscription(user.id);

    // Generate email verification OTP
    const code = generateOtp();
    const otpToken = generateToken();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await authRepository.createOtp({
      userId: user.id,
      code,
      token: otpToken,
      type: 'VERIFY_EMAIL',
      expiresAt,
    });

    await sendOtpEmail(email, code);
    await sendWelcomeEmail(email, name);

    return { otpToken, message: 'Verification code sent to your email' };
  },

  async login(email: string, password: string) {
    const user = await authRepository.findUserByEmail(email);
    if (!user || !user.hashPassword) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.isActive) {
      throw new AppError('Account is disabled', 403);
    }

    const valid = await bcrypt.compare(password, user.hashPassword);
    if (!valid) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = signJwt(user.id, user.role);
    const { hashPassword: _, ...userWithoutPassword } = user;

    return { token, user: userWithoutPassword };
  },

  async socialAuth(provider: 'google' | 'apple', providerToken: string) {
    // Verify the token with the provider
    const profile = await verifySocialToken(provider, providerToken);

    let user =
      provider === 'google'
        ? await authRepository.findUserByGoogleId(profile.id)
        : await authRepository.findUserByAppleId(profile.id);

    if (!user) {
      // Check if email already exists
      const existingByEmail = await authRepository.findUserByEmail(profile.email);
      if (existingByEmail) {
        // Link social account to existing user
        const updateData = provider === 'google' ? { googleId: profile.id } : { appleId: profile.id };
        user = await authRepository.updateUser(existingByEmail.id, updateData) as typeof existingByEmail;
      } else {
        // Create new user
        user = await authRepository.createUser({
          email: profile.email,
          name: profile.name,
          [provider === 'google' ? 'googleId' : 'appleId']: profile.id,
          isEmailVerified: true,
        });
        await authRepository.createSubscription(user.id);
      }
    }

    const token = signJwt(user.id, user.role);
    const { hashPassword: _, ...userWithoutPassword } = user;

    return { token, user: userWithoutPassword };
  },

  async verifyEmail(otpToken: string, code: string) {
    const otp = await authRepository.findOtpByToken(otpToken);

    if (!otp || otp.used || otp.expiresAt < new Date() || otp.code !== code || otp.type !== 'VERIFY_EMAIL') {
      throw new AppError('Invalid or expired verification code', 400);
    }

    await authRepository.markOtpUsed(otp.id);
    await authRepository.updateUser(otp.userId, { isEmailVerified: true });

    const token = signJwt(otp.user.id, otp.user.role);
    const { hashPassword: _, ...userWithoutPassword } = otp.user;

    return { token, user: userWithoutPassword };
  },

  async forgotPassword(email: string) {
    const user = await authRepository.findUserByEmail(email);

    // Don't reveal if email exists
    if (!user) {
      return { message: 'If an account exists with that email, a reset code has been sent' };
    }

    const code = generateOtp();
    const otpToken = generateToken();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await authRepository.createOtp({
      userId: user.id,
      code,
      token: otpToken,
      type: 'RESET_PASSWORD',
      expiresAt,
    });

    await sendOtpEmail(email, code);

    return { otpToken, message: 'If an account exists with that email, a reset code has been sent' };
  },

  async resetPassword(otpToken: string, code: string, newPassword: string) {
    const otp = await authRepository.findOtpByToken(otpToken);

    if (!otp || otp.used || otp.expiresAt < new Date() || otp.code !== code || otp.type !== 'RESET_PASSWORD') {
      throw new AppError('Invalid or expired reset code', 400);
    }

    const hashPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await authRepository.markOtpUsed(otp.id);
    await authRepository.updateUser(otp.userId, { hashPassword });

    return { message: 'Password reset successfully' };
  },

  async getMe(userId: number) {
    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const { hashPassword: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  async updateProfile(
    userId: number,
    data: { name?: string; email?: string; currentPassword?: string; newPassword?: string },
  ) {
    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const updateData: Record<string, unknown> = {};

    if (data.name) updateData.name = data.name;

    if (data.email && data.email !== user.email) {
      const existing = await authRepository.findUserByEmail(data.email);
      if (existing) {
        throw new AppError('Email already in use', 409);
      }
      updateData.email = data.email;
      updateData.isEmailVerified = false;
    }

    if (data.newPassword) {
      if (!data.currentPassword || !user.hashPassword) {
        throw new AppError('Current password required', 400);
      }
      const valid = await bcrypt.compare(data.currentPassword, user.hashPassword);
      if (!valid) {
        throw new AppError('Current password is incorrect', 400);
      }
      updateData.hashPassword = await bcrypt.hash(data.newPassword, SALT_ROUNDS);
    }

    const updated = await authRepository.updateUser(userId, updateData);
    const { hashPassword: _, ...userWithoutPassword } = updated as typeof user;
    return userWithoutPassword;
  },
};

// Social token verification helpers
async function verifySocialToken(
  provider: 'google' | 'apple',
  token: string,
): Promise<{ id: string; email: string; name: string }> {
  if (provider === 'google') {
    return verifyGoogleToken(token);
  }
  return verifyAppleToken(token);
}

async function verifyGoogleToken(token: string): Promise<{ id: string; email: string; name: string }> {
  const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${token}`);
  if (!response.ok) {
    throw new AppError('Invalid Google token', 401);
  }

  const data = (await response.json()) as { sub: string; email: string; name?: string };

  if (data.email === undefined) {
    throw new AppError('Google account has no email', 400);
  }

  return { id: data.sub, email: data.email, name: data.name || 'User' };
}

async function verifyAppleToken(token: string): Promise<{ id: string; email: string; name: string }> {
  // Apple Sign In: decode the identity token (JWT)
  // In production, verify signature against Apple's public keys
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new AppError('Invalid Apple token', 401);
  }

  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString()) as {
      sub: string;
      email: string;
    };
    return { id: payload.sub, email: payload.email, name: 'User' };
  } catch {
    throw new AppError('Invalid Apple token', 401);
  }
}
