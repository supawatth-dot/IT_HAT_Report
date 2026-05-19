import { PrismaClient, Asset, AssetType, AssetStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { parsePagination, buildPaginatedResult } from '../../shared/utils/pagination.util';
import { PaginatedResult } from '../../shared/types';

interface AssetFilter {
  type?: AssetType;
  status?: AssetStatus;
  assignedToId?: string;
  warrantyExpiringSoon?: string;
  page?: string | number;
  limit?: string | number;
}

export class AssetsRepository {
  constructor(private readonly db: PrismaClient = prisma) {}

  async findAll(filter: AssetFilter): Promise<PaginatedResult<unknown>> {
    const { skip, take, page, limit } = parsePagination(filter);
    const where: Record<string, unknown> = {};
    if (filter.type) where['type'] = filter.type;
    if (filter.status) where['status'] = filter.status;
    if (filter.assignedToId) where['assignedToId'] = filter.assignedToId;
    if (filter.warrantyExpiringSoon === 'true') {
      where['warrantyExpiryDate'] = {
        lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        gte: new Date(),
      };
    }

    const [data, total] = await Promise.all([
      this.db.asset.findMany({
        where,
        skip,
        take,
        include: { assignedTo: { select: { id: true, name: true, email: true, department: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.db.asset.count({ where }),
    ]);
    return buildPaginatedResult(data, total, page, limit);
  }

  async findById(id: string): Promise<Asset | null> {
    return this.db.asset.findUnique({
      where: { id },
      include: {
        assignedTo: { select: { id: true, name: true, email: true, department: true } },
        history: {
          take: 20,
          orderBy: { createdAt: 'desc' },
          include: {
            performedBy: { select: { name: true } },
            fromUser: { select: { name: true } },
            toUser: { select: { name: true } },
          },
        },
      },
    }) as Promise<Asset | null>;
  }

  async create(data: {
    assetTag: string;
    name: string;
    type: AssetType;
    brand?: string;
    model?: string;
    serialNumber?: string;
    purchaseDate?: Date;
    warrantyExpiryDate?: Date;
    purchaseCost?: number;
    vendor?: string;
    notes?: string;
  }): Promise<Asset> {
    return this.db.asset.create({ data }) as Promise<Asset>;
  }

  async update(id: string, data: Partial<{
    name: string; type: AssetType; brand: string; model: string;
    serialNumber: string; status: AssetStatus; assignedToId: string | null;
    purchaseDate: Date; warrantyExpiryDate: Date; purchaseCost: number;
    vendor: string; notes: string; lastAssignedAt: Date;
  }>): Promise<Asset> {
    return this.db.asset.update({ where: { id }, data }) as Promise<Asset>;
  }

  async addHistory(data: {
    assetId: string;
    action: string;
    performedById: string;
    fromUserId?: string;
    toUserId?: string;
    notes?: string;
  }): Promise<void> {
    await this.db.assetHistory.create({ data });
  }

  async findExpiringSoonWarranties(days: number): Promise<Asset[]> {
    return this.db.asset.findMany({
      where: {
        warrantyExpiryDate: {
          lte: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
          gte: new Date(),
        },
        status: { not: 'RETIRED' },
      },
      include: { assignedTo: { select: { name: true, email: true } } },
    }) as Promise<Asset[]>;
  }

  async findUnusedLicenses(days: number): Promise<Asset[]> {
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    return this.db.asset.findMany({
      where: {
        type: 'LICENSE',
        status: 'AVAILABLE',
        OR: [{ lastAssignedAt: null }, { lastAssignedAt: { lt: cutoff } }],
      },
    }) as Promise<Asset[]>;
  }

  async getStats(): Promise<Record<string, unknown>> {
    const [byStatus, byType, totalValue] = await Promise.all([
      this.db.asset.groupBy({ by: ['status'], _count: { id: true } }),
      this.db.asset.groupBy({ by: ['type'], _count: { id: true } }),
      this.db.asset.aggregate({
        _sum: { purchaseCost: true },
        _count: { id: true },
        where: { status: { not: 'RETIRED' } },
      }),
    ]);
    return { byStatus, byType, totalActiveAssets: totalValue._count.id, totalValue: totalValue._sum.purchaseCost };
  }
}
