import { PrismaClient, User, UserRole } from '@prisma/client';
import { prisma } from '../../config/database';

interface CreateUserData {
  email: string;
  password: string;
  name: string;
  role?: UserRole;
  department?: string;
}

export class AuthRepository {
  private db: PrismaClient;

  constructor(db: PrismaClient = prisma) {
    this.db = db;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.db.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.db.user.findUnique({
      where: { id },
      include: {
        employee: true,
        securityProfile: true,
      },
    }) as Promise<User | null>;
  }

  async createUser(data: CreateUserData): Promise<User> {
    return this.db.user.create({
      data: {
        email: data.email.toLowerCase().trim(),
        password: data.password,
        name: data.name,
        role: data.role ?? 'EMPLOYEE',
        department: data.department,
        lastPasswordChange: new Date(),
      },
    });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.db.user.update({
      where: { id },
      data: { updatedAt: new Date() },
    });
  }

  async updatePassword(id: string, hashedPassword: string): Promise<void> {
    await this.db.user.update({
      where: { id },
      data: {
        password: hashedPassword,
        lastPasswordChange: new Date(),
      },
    });
  }

  async getUserWithDetails(id: string) {
    return this.db.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
        mfaEnabled: true,
        lastPasswordChange: true,
        createdAt: true,
        updatedAt: true,
        employee: {
          select: {
            id: true,
            employeeId: true,
            department: true,
            position: true,
            managerId: true,
            hireDate: true,
            status: true,
          },
        },
        securityProfile: {
          select: {
            riskScore: true,
            riskLevel: true,
            lastAssessedAt: true,
          },
        },
      },
    });
  }
}
