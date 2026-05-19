import { Router, Request, Response, NextFunction } from 'express';
import { DashboardService } from './dashboard.service';
import { requireRole } from '../../shared/middleware/rbac.middleware';

const router = Router();
const service = new DashboardService();

/**
 * @openapi
 * /dashboard/executive-summary:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get executive summary with all KPIs
 *     description: Returns combined KPIs for employees, assets, tickets, and security
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Executive summary dashboard data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: object
 *                   properties:
 *                     employees: { type: object }
 *                     assets: { type: object }
 *                     tickets: { type: object }
 *                     security: { type: object }
 *                     recentActivity: { type: array }
 */
router.get('/executive-summary', requireRole('ADMIN', 'MANAGER'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const summary = await service.getExecutiveSummary();
    res.json({ success: true, data: summary });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /dashboard/employees:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get employee KPIs for dashboard
 *     security:
 *       - BearerAuth: []
 */
router.get('/employees', requireRole('ADMIN', 'MANAGER'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const kpis = await service.getEmployeeKPIs();
    res.json({ success: true, data: kpis });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /dashboard/assets:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get asset KPIs for dashboard
 *     security:
 *       - BearerAuth: []
 */
router.get('/assets', requireRole('ADMIN', 'MANAGER', 'IT_STAFF'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const kpis = await service.getAssetKPIs();
    res.json({ success: true, data: kpis });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /dashboard/tickets:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get ticket KPIs for dashboard
 *     security:
 *       - BearerAuth: []
 */
router.get('/tickets', requireRole('ADMIN', 'MANAGER', 'IT_STAFF'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const kpis = await service.getTicketKPIs();
    res.json({ success: true, data: kpis });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /dashboard/security:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get security KPIs for dashboard
 *     security:
 *       - BearerAuth: []
 */
router.get('/security', requireRole('ADMIN', 'MANAGER'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const kpis = await service.getSecurityKPIs();
    res.json({ success: true, data: kpis });
  } catch (err) { next(err); }
});

export { router as dashboardRouter };
