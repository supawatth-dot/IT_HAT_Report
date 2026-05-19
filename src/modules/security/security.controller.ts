import { Router, Request, Response, NextFunction } from 'express';
import { SecurityService } from './security.service';
import { validate } from '../../shared/middleware/validate.middleware';
import { requireRole } from '../../shared/middleware/rbac.middleware';
import { updateSecurityProfileSchema, updateRemediationSchema } from './security.schema';

const router = Router();
const service = new SecurityService();

/**
 * @openapi
 * /security/risk-summary:
 *   get:
 *     tags: [Security]
 *     summary: Get organization-wide risk summary
 *     security:
 *       - BearerAuth: []
 */
router.get('/risk-summary', requireRole('ADMIN', 'MANAGER'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const summary = await service.getOrganizationRiskSummary();
    res.json({ success: true, data: summary });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /security/profiles:
 *   get:
 *     tags: [Security]
 *     summary: List all security profiles (paginated)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: riskLevel
 *         schema: { type: string, enum: [LOW,MEDIUM,HIGH,CRITICAL] }
 */
router.get('/profiles', requireRole('ADMIN', 'IT_STAFF', 'MANAGER'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.getAllProfiles(req.query as Record<string, string>);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /security/users/{userId}/risk-profile:
 *   get:
 *     tags: [Security]
 *     summary: Get risk profile for a specific user
 *     security:
 *       - BearerAuth: []
 */
router.get('/users/:userId/risk-profile', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await service.getUserRiskProfile(req.params['userId']!);
    res.json({ success: true, data: profile });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /security/users/{userId}/assess:
 *   post:
 *     tags: [Security]
 *     summary: Run security risk assessment for a user
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               mfaEnabled: { type: boolean }
 *               lastPasswordChange: { type: string, format: date-time }
 *               phishingExposureCount: { type: integer, minimum: 0 }
 *               deviceCompliance: { type: boolean }
 */
router.post('/users/:userId/assess', requireRole('ADMIN', 'IT_STAFF'), validate(updateSecurityProfileSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.assessUser(req.params['userId']!, req.body, req.user!.id);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /security/users/{userId}/remediations:
 *   get:
 *     tags: [Security]
 *     summary: Get remediation actions for a user
 *     security:
 *       - BearerAuth: []
 */
router.get('/users/:userId/remediations', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const remediations = await service.getRemediationActions(req.params['userId']!);
    res.json({ success: true, data: remediations });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /security/remediations/{actionId}:
 *   put:
 *     tags: [Security]
 *     summary: Update remediation action status
 *     security:
 *       - BearerAuth: []
 */
router.put('/remediations/:actionId', requireRole('ADMIN', 'IT_STAFF'), validate(updateRemediationSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.updateRemediationStatus(req.params['actionId']!, req.body.status, req.user!.id);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /security/bulk-assess:
 *   post:
 *     tags: [Security]
 *     summary: Run security assessment for all active users
 *     security:
 *       - BearerAuth: []
 */
router.post('/bulk-assess', requireRole('ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.bulkAssessAllUsers(req.user!.id);
    res.json({ success: true, data: result, message: `Bulk assessment completed. ${result.processed}/${result.total} users processed.` });
  } catch (err) { next(err); }
});

export { router as securityRouter };
