import { AssetsRepository } from './assets.repository';
import { AppError } from '../../shared/middleware/error.middleware';
import { logAudit } from '../../shared/utils/audit-logger.util';
import { prisma } from '../../config/database';
import { CreateAssetInput, UpdateAssetInput, AssignAssetInput } from './assets.schema';

export class AssetsService {
  constructor(private readonly repo = new AssetsRepository()) {}

  async getAssets(query: Record<string, string>) {
    return this.repo.findAll(query);
  }

  async getAssetById(id: string) {
    const asset = await this.repo.findById(id);
    if (!asset) throw new AppError('Asset not found.', 404);
    return asset;
  }

  async createAsset(data: CreateAssetInput, createdById: string) {
    const asset = await this.repo.create({
      ...data,
      purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : undefined,
      warrantyExpiryDate: data.warrantyExpiryDate ? new Date(data.warrantyExpiryDate) : undefined,
    });
    await logAudit({ userId: createdById, action: 'ASSET_CREATED', resource: 'Asset', resourceId: asset.id, details: { assetTag: data.assetTag, type: data.type }, prisma });
    return asset;
  }

  async updateAsset(id: string, data: UpdateAssetInput, updatedById: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new AppError('Asset not found.', 404);

    const asset = await this.repo.update(id, {
      ...data,
      purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : undefined,
      warrantyExpiryDate: data.warrantyExpiryDate ? new Date(data.warrantyExpiryDate) : undefined,
    });
    await logAudit({ userId: updatedById, action: 'ASSET_UPDATED', resource: 'Asset', resourceId: id, details: data as Record<string, unknown>, prisma });
    return asset;
  }

  async assignAsset(assetId: string, data: AssignAssetInput, assignedById: string) {
    const asset = await this.repo.findById(assetId);
    if (!asset) throw new AppError('Asset not found.', 404);
    if (asset.status === 'RETIRED') throw new AppError('Cannot assign a retired asset.', 400);
    if (asset.status === 'ASSIGNED') throw new AppError('Asset is already assigned. Unassign it first.', 400);

    const updated = await this.repo.update(assetId, {
      status: 'ASSIGNED',
      assignedToId: data.userId,
      lastAssignedAt: new Date(),
    });

    await this.repo.addHistory({
      assetId,
      action: 'ASSIGNED',
      performedById: assignedById,
      fromUserId: undefined,
      toUserId: data.userId,
      notes: data.notes,
    });

    await logAudit({ userId: assignedById, action: 'ASSET_ASSIGNED', resource: 'Asset', resourceId: assetId, details: { toUserId: data.userId }, prisma });
    return updated;
  }

  async unassignAsset(assetId: string, unassignedById: string) {
    const asset = await this.repo.findById(assetId);
    if (!asset) throw new AppError('Asset not found.', 404);
    if (asset.status !== 'ASSIGNED') throw new AppError('Asset is not currently assigned.', 400);

    const prevUserId = (asset as typeof asset & { assignedToId?: string }).assignedToId;
    const updated = await this.repo.update(assetId, { status: 'AVAILABLE', assignedToId: null });

    await this.repo.addHistory({
      assetId,
      action: 'UNASSIGNED',
      performedById: unassignedById,
      fromUserId: prevUserId,
      notes: 'Asset unassigned',
    });

    await logAudit({ userId: unassignedById, action: 'ASSET_UNASSIGNED', resource: 'Asset', resourceId: assetId, prisma });
    return updated;
  }

  async retireAsset(assetId: string, retiredById: string) {
    const asset = await this.repo.findById(assetId);
    if (!asset) throw new AppError('Asset not found.', 404);

    const updated = await this.repo.update(assetId, { status: 'RETIRED', assignedToId: null });
    await this.repo.addHistory({ assetId, action: 'RETIRED', performedById: retiredById });
    await logAudit({ userId: retiredById, action: 'ASSET_RETIRED', resource: 'Asset', resourceId: assetId, prisma });
    return updated;
  }

  async getAssetHistory(assetId: string) {
    const asset = await this.repo.findById(assetId);
    if (!asset) throw new AppError('Asset not found.', 404);
    return (asset as typeof asset & { history: unknown[] }).history;
  }

  async getAssetStats() {
    return this.repo.getStats();
  }
}
