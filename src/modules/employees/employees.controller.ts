import { Router, Request, Response, NextFunction } from 'express';
import { EmployeesService } from './employees.service';
import { validate } from '../../shared/middleware/validate.middleware';
import { requireRole } from '../../shared/middleware/rbac.middleware';
import { createEmployeeSchema, updateEmployeeSchema, offboardingSchema, approvalSchema } from './employees.schema';

const router = Router();
const service = new EmployeesService();

/**
 * @openapi
 * /employees:
 *   get:
 *     tags: [Employees]
 *     summary: List all employees (paginated)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: department
 *         schema: { type: string }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [ACTIVE, ONBOARDING, OFFBOARDING, TERMINATED] }
 *     responses:
 *       200:
 *         description: Paginated list of employees
 */
router.get('/', requireRole('ADMIN', 'IT_STAFF', 'MANAGER'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.getEmployees(req.query as Record<string, string>);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /employees/{id}:
 *   get:
 *     tags: [Employees]
 *     summary: Get employee by ID
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Employee details
 *       404:
 *         description: Not found
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const employee = await service.getEmployeeById(req.params['id']!);
    res.json({ success: true, data: employee });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /employees:
 *   post:
 *     tags: [Employees]
 *     summary: Create employee and initiate onboarding workflow
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, employeeId, department, position, hireDate]
 *             properties:
 *               userId: { type: string, format: uuid }
 *               employeeId: { type: string }
 *               department: { type: string }
 *               position: { type: string }
 *               managerId: { type: string }
 *               hireDate: { type: string, format: date }
 *               systemAccess: { type: array, items: { type: string } }
 *               equipment: { type: array, items: { type: string } }
 *     responses:
 *       201:
 *         description: Onboarding workflow started
 */
router.post('/', requireRole('ADMIN', 'IT_STAFF'), validate(createEmployeeSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.createEmployee(req.body, req.user!.id);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /employees/{id}:
 *   put:
 *     tags: [Employees]
 *     summary: Update employee record
 *     security:
 *       - BearerAuth: []
 */
router.put('/:id', requireRole('ADMIN', 'IT_STAFF'), validate(updateEmployeeSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const employee = await service.updateEmployee(req.params['id']!, req.body);
    res.json({ success: true, data: employee });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /employees/{id}/offboard:
 *   post:
 *     tags: [Employees]
 *     summary: Initiate employee offboarding workflow
 *     security:
 *       - BearerAuth: []
 */
router.post('/:id/offboard', requireRole('ADMIN', 'MANAGER'), validate(offboardingSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.initiateOffboarding(req.params['id']!, req.body, req.user!.id);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /employees/{id}/approvals:
 *   get:
 *     tags: [Employees]
 *     summary: Get workflow approvals for an employee
 *     security:
 *       - BearerAuth: []
 */
router.get('/:id/approvals', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const approvals = await service.getApprovalsByEmployee(req.params['id']!);
    res.json({ success: true, data: approvals });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /employees/approvals/{approvalId}:
 *   put:
 *     tags: [Employees]
 *     summary: Approve or reject a workflow approval
 *     security:
 *       - BearerAuth: []
 */
router.put('/approvals/:approvalId', requireRole('ADMIN', 'MANAGER'), validate(approvalSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.approveWorkflow(req.params['approvalId']!, req.user!.id, req.body);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
});

export { router as employeesRouter };
