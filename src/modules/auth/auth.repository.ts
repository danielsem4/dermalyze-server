import prisma from '../../lib/prisma';
import { OtpType } from '@prisma/client';

export const authRepository = {
  async findUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  async findUserById(id: number) {
    return prisma.user.findUnique({ where: { id } });
  },

  async findUserByGoogleId(googleId: string) {
    return prisma.user.findUnique({ where: { googleId } });
  },

  async findUserByAppleId(appleId: string) {
    return prisma.user.findUnique({ where: { appleId } });
  },

  async findUserByPhoneNumber(phoneNumber: string) {
    return prisma.user.findUnique({ where: { phoneNumber } });
  },

  async createUser(data: {
    email: string;
    name: string;
    phoneNumber?: string;
    hashPassword?: string;
    googleId?: string;
    appleId?: string;
    isEmailVerified?: boolean;
  }) {
    return prisma.user.create({ data });
  },

  async updateUser(id: number, data: Record<string, unknown>) {
    return prisma.user.update({ where: { id }, data });
  },

  async createOtp(data: {
    userId: number;
    code: string;
    token: string;
    type: OtpType;
    expiresAt: Date;
  }) {
    return prisma.otpCode.create({ data });
  },

  async findOtpByToken(token: string) {
    return prisma.otpCode.findUnique({
      where: { token },
      include: { user: true },
    });
  },

  async markOtpUsed(id: number) {
    return prisma.otpCode.update({
      where: { id },
      data: { used: true },
    });
  },

  async createSubscription(userId: number) {
    return prisma.subscription.create({
      data: {
        userId,
        plan: 'FREE',
        status: 'ACTIVE',
      },
    });
  },
};
