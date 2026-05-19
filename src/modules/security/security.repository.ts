import { PrismaClient, SecurityProfile, RiskLevel } from '@prisma/client';
import { prisma } from '../../config/database';
import { parsePagination, buildPaginatedResult } from '../../shared/utils/pagination.util';
import { PaginatedResult } from '../../shared/types';

export class SecurityRepository {
  constructor(private readonly db: PrismaClient = prisma) {}

  async findByUserId(userId: string): Promise<SecurityProfile | null> {
    return this.db.securityProfile.findUnique({
      where: { userId },
      include: {
        user: { select: { id: true, name: true, email: true, department: true } },
        remediationActions: { orderBy: { createdAt: 'desc' } },
      },
    }) as Promise<SecurityProfile | null>;
  }

  async upsert(userId: string, data: {
    mfaEnabled: boolean;
    lastPasswordChange: Date;
    passwordAge: number;
    phishingExposureCount: number;
    deviceCompliance: boolean;
    riskScore: number;
    riskLevel: RiskLevel;
    lastAssessedAt: Date;
  }): Promise<SecurityProfile> {
    return this.db.securityProfile.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    }) as Promise<SecurityProfile>;
  }

  async createRemediationActions(securityProfileId: string, actions: Array<{
    action: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    dueDate?: Date;
  }>): Promise<void> {
    await this.db.remediationAction.deleteMany({ where: { securityProfileId, status: 'PENDING' } });
    if (actions.length > 0) {
      await this.db.remediationAction.createMany({
        data: actions.map((a) => ({ securityProfileId, ...a })),
      });
    }
  }

  async updateRemediationStatus(actionId: string, status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'): Promise<void> {
    await this.db.remediationAction.update({
      where: { id: actionId },
      data: { status, completedAt: status === 'COMPLETED' ? new Date() : null },
    });
  }

  async getOrganizationSummary() {
    const [byRiskLevel, avgScore, total] = await Promise.all([
      this.db.securityProfile.groupBy({ by: ['riskLevel'], _count: { id: true } }),
      this.db.securityProfile.aggregate({ _avg: { riskScore: true }, _count: { id: true } }),
      this.db.user.count({ where: { isActive: true } }),
    ]);
    return { byRiskLevel, avgRiskScore: Math.round(avgScore._avg.riskScore ?? 100), profiledUsers: avgScore._count.id, totalActiveUsers: total };
  }

  async findAllProfiles(filter: { riskLevel?: RiskLevel; page?: string | number; limit?: string | number }): Promise<PaginatedResult<unknown>> {
    const { skip, take, page, limit } = parsePagination(filter);
    const where: Record<string, unknown> = {};
    if (filter.riskLevel) where['riskLevel'] = filter.riskLevel;

    const [data, total] = await Promise.all([
      this.db.securityProfile.findMany({
        where,
        skip,
        take,
        include: { user: { select: { id: true, name: true, email: true, department: true } } },
        orderBy: { riskScore: 'asc' },
      }),
      this.db.securityProfile.count({ where }),
    ]);
    return buildPaginatedResult(data, total, page, limit);
  }

  async findAllActiveUsers(): Promise<Array<{ id: string; mfaEnabled: boolean; lastPasswordChange: Date }>> {
    return this.db.user.findMany({
      where: { isActive: true },
      select: { id: true, mfaEnabled: true, lastPasswordChange: true },
    });
  }
}
