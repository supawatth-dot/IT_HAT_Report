import bcrypt from 'bcryptjs';
import { AuthRepository } from './auth.repository';
import { signToken } from '../../shared/utils/jwt.util';
import { AppError } from '../../shared/middleware/error.middleware';
import { LoginInput, RegisterInput, ChangePasswordInput } from './auth.schema';

export class AuthService {
  private repository: AuthRepository;

  constructor(repository: AuthRepository = new AuthRepository()) {
    this.repository = repository;
  }

  async login(data: LoginInput): Promise<{ token: string; user: Record<string, unknown> }> {
    const user = await this.repository.findByEmail(data.email);
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated. Contact IT support.', 403);
    }

    const isValidPassword = await bcrypt.compare(data.password, user.password);
    if (!isValidPassword) {
      throw new AppError('Invalid email or password.', 401);
    }

    await this.repository.updateLastLogin(user.id);

    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role as 'ADMIN' | 'IT_STAFF' | 'MANAGER' | 'EMPLOYEE',
      name: user.name,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
        isActive: user.isActive,
        mfaEnabled: user.mfaEnabled,
      },
    };
  }

  async register(data: RegisterInput): Promise<{ token: string; user: Record<string, unknown> }> {
    const existing = await this.repository.findByEmail(data.email);
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const user = await this.repository.createUser({
      email: data.email,
      password: hashedPassword,
      name: data.name,
      role: data.role,
      department: data.department,
    });

    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role as 'ADMIN' | 'IT_STAFF' | 'MANAGER' | 'EMPLOYEE',
      name: user.name,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
        isActive: user.isActive,
        mfaEnabled: user.mfaEnabled,
      },
    };
  }

  async getProfile(userId: string): Promise<Record<string, unknown>> {
    const user = await this.repository.getUserWithDetails(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }
    return user as Record<string, unknown>;
  }

  async changePassword(userId: string, data: ChangePasswordInput): Promise<void> {
    const user = await this.repository.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    const isValidPassword = await bcrypt.compare(data.oldPassword, user.password);
    if (!isValidPassword) {
      throw new AppError('Current password is incorrect.', 400);
    }

    if (data.oldPassword === data.newPassword) {
      throw new AppError('New password must be different from current password.', 400);
    }

    const hashedPassword = await bcrypt.hash(data.newPassword, 12);
    await this.repository.updatePassword(userId, hashedPassword);
  }
}
