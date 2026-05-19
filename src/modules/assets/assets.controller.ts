import { Router, Request, Response, NextFunction } from 'express';
import { AssetsService } from './assets.service';
import { validate } from '../../shared/middleware/validate.middleware';
import { requireRole } from '../../shared/middleware/rbac.middleware';
import { createAssetSchema, updateAssetSchema, assignAssetSchema } from './assets.schema';

const router = Router();
const service = new AssetsService();

/**
 * @openapi
 * /assets:
 *   get:
 *     tags: [Assets]
 *     summary: List all assets (paginated, filterable)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [LAPTOP,DESKTOP,MONITOR,PHONE,TABLET,SERVER,LICENSE,OTHER] }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [AVAILABLE,ASSIGNED,MAINTENANCE,RETIRED,LOST] }
 *       - in: query
 *         name: warrantyExpiringSoon
 *         schema: { type: boolean }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.getAssets(req.query as Record<string, string>);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /assets/stats/summary:
 *   get:
 *     tags: [Assets]
 *     summary: Get asset statistics summary
 *     security:
 *       - BearerAuth: []
 */
router.get('/stats/summary', requireRole('ADMIN', 'IT_STAFF', 'MANAGER'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await service.getAssetStats();
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /assets/{id}:
 *   get:
 *     tags: [Assets]
 *     summary: Get asset by ID
 *     security:
 *       - BearerAuth: []
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const asset = await service.getAssetById(req.params['id']!);
    res.json({ success: true, data: asset });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /assets/{id}/history:
 *   get:
 *     tags: [Assets]
 *     summary: Get asset change history
 *     security:
 *       - BearerAuth: []
 */
router.get('/:id/history', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const history = await service.getAssetHistory(req.params['id']!);
    res.json({ success: true, data: history });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /assets:
 *   post:
 *     tags: [Assets]
 *     summary: Create a new asset
 *     security:
 *       - BearerAuth: []
 */
router.post('/', requireRole('ADMIN', 'IT_STAFF'), validate(createAssetSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const asset = await service.createAsset(req.body, req.user!.id);
    res.status(201).json({ success: true, data: asset });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /assets/{id}:
 *   put:
 *     tags: [Assets]
 *     summary: Update asset details
 *     security:
 *       - BearerAuth: []
 */
router.put('/:id', requireRole('ADMIN', 'IT_STAFF'), validate(updateAssetSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const asset = await service.updateAsset(req.params['id']!, req.body, req.user!.id);
    res.json({ success: true, data: asset });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /assets/{id}/assign:
 *   post:
 *     tags: [Assets]
 *     summary: Assign asset to a user
 *     security:
 *       - BearerAuth: []
 */
router.post('/:id/assign', requireRole('ADMIN', 'IT_STAFF'), validate(assignAssetSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const asset = await service.assignAsset(req.params['id']!, req.body, req.user!.id);
    res.json({ success: true, data: asset, message: 'Asset assigned successfully.' });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /assets/{id}/unassign:
 *   post:
 *     tags: [Assets]
 *     summary: Unassign asset from current user
 *     security:
 *       - BearerAuth: []
 */
router.post('/:id/unassign', requireRole('ADMIN', 'IT_STAFF'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const asset = await service.unassignAsset(req.params['id']!, req.user!.id);
    res.json({ success: true, data: asset, message: 'Asset unassigned successfully.' });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /assets/{id}:
 *   delete:
 *     tags: [Assets]
 *     summary: Retire an asset (soft delete)
 *     security:
 *       - BearerAuth: []
 */
router.delete('/:id', requireRole('ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const asset = await service.retireAsset(req.params['id']!, req.user!.id);
    res.json({ success: true, data: asset, message: 'Asset retired successfully.' });
  } catch (err) { next(err); }
});

export { router as assetsRouter };
