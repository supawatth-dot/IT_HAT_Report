import { TicketsRepository } from './tickets.repository';
import { AppError } from '../../shared/middleware/error.middleware';
import { logAudit } from '../../shared/utils/audit-logger.util';
import { prisma } from '../../config/database';
import { CreateTicketInput, UpdateTicketInput, AddCommentInput } from './tickets.schema';

export class TicketsService {
  constructor(private readonly repo = new TicketsRepository()) {}

  async getTickets(query: Record<string, string>) {
    return this.repo.findAll(query);
  }

  async getTicketById(id: string) {
    const ticket = await this.repo.findById(id);
    if (!ticket) throw new AppError('Ticket not found.', 404);
    return ticket;
  }

  async createTicket(data: CreateTicketInput, createdById: string) {
    const [ticketNumber, slaDeadline, autoAssignee] = await Promise.all([
      this.repo.generateTicketNumber(),
      this.repo.calculateSLADeadline(data.priority),
      this.repo.findAutoAssignee(),
    ]);

    const ticket = await this.repo.create({
      ticketNumber,
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority,
      createdById,
      assignedToId: autoAssignee?.id,
      slaDeadline,
    });

    await logAudit({
      userId: createdById,
      action: 'TICKET_CREATED',
      resource: 'Ticket',
      resourceId: ticket.id,
      details: { ticketNumber, priority: data.priority, category: data.category, assignedTo: autoAssignee?.id },
      prisma,
    });

    return ticket;
  }

  async updateTicket(id: string, data: UpdateTicketInput, updatedById: string) {
    const ticket = await this.repo.findById(id);
    if (!ticket) throw new AppError('Ticket not found.', 404);

    const updateData: Record<string, unknown> = { ...data };

    if (data.status === 'RESOLVED' && ticket.status !== 'RESOLVED') {
      updateData['resolvedAt'] = new Date();
    }
    if (data.status === 'CLOSED') {
      updateData['closedAt'] = new Date();
    }

    const updated = await this.repo.update(id, updateData as Parameters<typeof this.repo.update>[1]);

    await logAudit({
      userId: updatedById,
      action: 'TICKET_UPDATED',
      resource: 'Ticket',
      resourceId: id,
      details: data as Record<string, unknown>,
      prisma,
    });

    return updated;
  }

  async addComment(ticketId: string, data: AddCommentInput, authorId: string) {
    const ticket = await this.repo.findById(ticketId);
    if (!ticket) throw new AppError('Ticket not found.', 404);
    if (ticket.status === 'CLOSED') throw new AppError('Cannot comment on a closed ticket.', 400);

    return this.repo.addComment({ ticketId, authorId, content: data.content, isInternal: data.isInternal });
  }

  async getComments(ticketId: string) {
    const ticket = await this.repo.findById(ticketId);
    if (!ticket) throw new AppError('Ticket not found.', 404);
    return (ticket as typeof ticket & { comments: unknown[] }).comments;
  }

  async escalateTicket(ticketId: string, escalatedById: string) {
    const ticket = await this.repo.findById(ticketId);
    if (!ticket) throw new AppError('Ticket not found.', 404);

    const priorityMap: Record<string, 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'> = {
      LOW: 'MEDIUM',
      MEDIUM: 'HIGH',
      HIGH: 'CRITICAL',
      CRITICAL: 'CRITICAL',
    };

    const newPriority = priorityMap[ticket.priority];
    const updated = await this.repo.update(ticketId, {
      priority: newPriority,
      escalatedAt: new Date(),
    });

    await logAudit({
      userId: escalatedById,
      action: 'TICKET_ESCALATED',
      resource: 'Ticket',
      resourceId: ticketId,
      details: { from: ticket.priority, to: newPriority },
      prisma,
    });

    return updated;
  }

  async getTicketStats() {
    return this.repo.getStats();
  }
}
