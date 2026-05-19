import { Router, Request, Response, NextFunction } from 'express';
import { TicketsService } from './tickets.service';
import { validate } from '../../shared/middleware/validate.middleware';
import { requireRole } from '../../shared/middleware/rbac.middleware';
import { createTicketSchema, updateTicketSchema, addCommentSchema } from './tickets.schema';

const router = Router();
const service = new TicketsService();

/**
 * @openapi
 * /tickets:
 *   get:
 *     tags: [Tickets]
 *     summary: List all tickets (paginated, filterable)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [OPEN,IN_PROGRESS,RESOLVED,CLOSED] }
 *       - in: query
 *         name: priority
 *         schema: { type: string, enum: [LOW,MEDIUM,HIGH,CRITICAL] }
 *       - in: query
 *         name: category
 *         schema: { type: string, enum: [HARDWARE,SOFTWARE,NETWORK,ACCESS,SECURITY,OTHER] }
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.getTickets(req.query as Record<string, string>);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /tickets/stats:
 *   get:
 *     tags: [Tickets]
 *     summary: Get ticket KPI statistics
 *     security:
 *       - BearerAuth: []
 */
router.get('/stats', requireRole('ADMIN', 'IT_STAFF', 'MANAGER'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await service.getTicketStats();
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /tickets/{id}:
 *   get:
 *     tags: [Tickets]
 *     summary: Get ticket by ID
 *     security:
 *       - BearerAuth: []
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ticket = await service.getTicketById(req.params['id']!);
    res.json({ success: true, data: ticket });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /tickets:
 *   post:
 *     tags: [Tickets]
 *     summary: Create a new support ticket
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, category]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               category: { type: string, enum: [HARDWARE,SOFTWARE,NETWORK,ACCESS,SECURITY,OTHER] }
 *               priority: { type: string, enum: [LOW,MEDIUM,HIGH,CRITICAL], default: MEDIUM }
 */
router.post('/', validate(createTicketSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ticket = await service.createTicket(req.body, req.user!.id);
    res.status(201).json({ success: true, data: ticket });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /tickets/{id}:
 *   put:
 *     tags: [Tickets]
 *     summary: Update ticket status, assignment or priority
 *     security:
 *       - BearerAuth: []
 */
router.put('/:id', requireRole('ADMIN', 'IT_STAFF'), validate(updateTicketSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ticket = await service.updateTicket(req.params['id']!, req.body, req.user!.id);
    res.json({ success: true, data: ticket });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /tickets/{id}/comments:
 *   post:
 *     tags: [Tickets]
 *     summary: Add a comment to a ticket
 *     security:
 *       - BearerAuth: []
 */
router.post('/:id/comments', validate(addCommentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const comment = await service.addComment(req.params['id']!, req.body, req.user!.id);
    res.status(201).json({ success: true, data: comment });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /tickets/{id}/comments:
 *   get:
 *     tags: [Tickets]
 *     summary: Get all comments for a ticket
 *     security:
 *       - BearerAuth: []
 */
router.get('/:id/comments', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const comments = await service.getComments(req.params['id']!);
    res.json({ success: true, data: comments });
  } catch (err) { next(err); }
});

/**
 * @openapi
 * /tickets/{id}/escalate:
 *   post:
 *     tags: [Tickets]
 *     summary: Escalate ticket priority
 *     security:
 *       - BearerAuth: []
 */
router.post('/:id/escalate', requireRole('ADMIN', 'IT_STAFF', 'MANAGER'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ticket = await service.escalateTicket(req.params['id']!, req.user!.id);
    res.json({ success: true, data: ticket, message: 'Ticket escalated.' });
  } catch (err) { next(err); }
});

export { router as ticketsRouter };
