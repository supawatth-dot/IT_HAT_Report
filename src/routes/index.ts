import { Router } from 'express';
import { authRouter } from '../modules/auth/auth.controller';
import { employeesRouter } from '../modules/employees/employees.controller';
import { assetsRouter } from '../modules/assets/assets.controller';
import { ticketsRouter } from '../modules/tickets/tickets.controller';
import { securityRouter } from '../modules/security/security.controller';
import { dashboardRouter } from '../modules/dashboard/dashboard.controller';
import { authenticate } from '../shared/middleware/auth.middleware';

const router = Router();

router.use('/auth', authRouter);
router.use('/employees', authenticate, employeesRouter);
router.use('/assets', authenticate, assetsRouter);
router.use('/tickets', authenticate, ticketsRouter);
router.use('/security', authenticate, securityRouter);
router.use('/dashboard', authenticate, dashboardRouter);

export { router as apiRouter };
