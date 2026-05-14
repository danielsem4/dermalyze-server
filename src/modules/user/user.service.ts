import { SkinType } from '@prisma/client';
import { userRepository } from './user.repository';
import { AppError } from '../../shared/errors/AppError';

export const userService = {
  async getProfile(userId: number) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const { hashPassword: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  async updateProfile(
    userId: number,
    data: {
      name?: string;
      skinType?: SkinType;
      allergies?: string[];
      languagePreference?: string;
    },
  ) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const updated = await userRepository.updateProfile(userId, data);
    const { hashPassword: _, ...userWithoutPassword } = updated;
    return userWithoutPassword;
  },

  async getScanHistory(userId: number, page: number = 1, limit: number = 20) {
    return userRepository.getScanHistory(userId, page, limit);
  },

  async deleteScan(scanId: number, userId: number) {
    const result = await userRepository.deleteScan(scanId, userId);
    if (result.count === 0) {
      throw new AppError('Scan not found', 404);
    }
  },
};
