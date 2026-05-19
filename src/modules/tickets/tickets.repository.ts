import { PrismaClient, Ticket, TicketStatus, TicketPriority, TicketCategory } from '@prisma/client';
import { prisma } from '../../config/database';
import { parsePagination, buildPaginatedResult } from '../../shared/utils/pagination.util';
import { SLA_HOURS } from '../../shared/types';
import { PaginatedResult } from '../../shared/types';

interface TicketFilter {
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: TicketCategory;
  assignedToId?: string;
  createdById?: string;
  page?: string | number;
  limit?: string | number;
}

export class TicketsRepository {
  constructor(private readonly db: PrismaClient = prisma) {}

  async findAll(filter: TicketFilter): Promise<PaginatedResult<unknown>> {
    const { skip, take, page, limit } = parsePagination(filter);
    const where: Record<string, unknown> = {};
    if (filter.status) where['status'] = filter.status;
    if (filter.priority) where['priority'] = filter.priority;
    if (filter.category) where['category'] = filter.category;
    if (filter.assignedToId) where['assignedToId'] = filter.assignedToId;
    if (filter.createdById) where['createdById'] = filter.createdById;

    const [data, total] = await Promise.all([
      this.db.ticket.findMany({
        where,
        skip,
        take,
        include: {
          createdBy: { select: { id: true, name: true, email: true } },
          assignedTo: { select: { id: true, name: true, email: true } },
        },
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      }),
      this.db.ticket.count({ where }),
    ]);
    return buildPaginatedResult(data, total, page, limit);
  }

  async findById(id: string): Promise<Ticket | null> {
    return this.db.ticket.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        assignedTo: { select: { id: true, name: true, email: true } },
        comments: {
          include: { author: { select: { id: true, name: true, role: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    }) as Promise<Ticket | null>;
  }

  async create(data: {
    ticketNumber: string;
    title: string;
    description: string;
    category: TicketCategory;
    priority: TicketPriority;
    createdById: string;
    assignedToId?: string;
    slaDeadline: Date;
  }): Promise<Ticket> {
    return this.db.ticket.create({
      data,
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    }) as Promise<Ticket>;
  }

  async update(id: string, data: Partial<{
    title: string; description: string; status: TicketStatus;
    priority: TicketPriority; assignedToId: string | null;
    resolvedAt: Date; closedAt: Date; escalatedAt: Date;
  }>): Promise<Ticket> {
    return this.db.ticket.update({ where: { id }, data }) as Promise<Ticket>;
  }

  async addComment(data: {
    ticketId: string;
    authorId: string;
    content: string;
    isInternal: boolean;
  }) {
    return this.db.ticketComment.create({
      data,
      include: { author: { select: { id: true, name: true, role: true } } },
    });
  }

  async findAutoAssignee(): Promise<{ id: string } | null> {
    const staffWithLowest = await this.db.user.findFirst({
      where: { role: 'IT_STAFF', isActive: true },
      orderBy: {
        assignedTickets: { _count: 'asc' },
      },
      select: { id: true },
    });
    return staffWithLowest;
  }

  async generateTicketNumber(): Promise<string> {
    const count = await this.db.ticket.count();
    const year = new Date().getFullYear();
    return `TKT-${year}-${String(count + 1).padStart(5, '0')}`;
  }

  async calculateSLADeadline(priority: TicketPriority): Promise<Date> {
    const hours = SLA_HOURS[priority];
    return new Date(Date.now() + hours * 60 * 60 * 1000);
  }

  async findOverdueSLA(): Promise<Ticket[]> {
    return this.db.ticket.findMany({
      where: {
        slaDeadline: { lt: new Date() },
        status: { in: ['OPEN', 'IN_PROGRESS'] },
      },
      include: {
        createdBy: { select: { name: true, email: true } },
        assignedTo: { select: { name: true, email: true } },
      },
    }) as Promise<Ticket[]>;
  }

  async getStats() {
    const [byStatus, byPriority, slaBreached, resolvedTickets] = await Promise.all([
      this.db.ticket.groupBy({ by: ['status'], _count: { id: true } }),
      this.db.ticket.groupBy({ by: ['priority'], _count: { id: true } }),
      this.db.ticket.count({
        where: { slaDeadline: { lt: new Date() }, status: { in: ['OPEN', 'IN_PROGRESS'] } },
      }),
      this.db.ticket.findMany({
        where: { status: 'RESOLVED', resolvedAt: { not: null } },
        select: { createdAt: true, resolvedAt: true },
        take: 100,
        orderBy: { resolvedAt: 'desc' },
      }),
    ]);

    const totalResolved = resolvedTickets.length;
    const avgResolutionMs = totalResolved > 0
      ? resolvedTickets.reduce((sum, t) => {
          const resolved = t.resolvedAt!.getTime();
          return sum + (resolved - t.createdAt.getTime());
        }, 0) / totalResolved
      : 0;
    const avgResolutionHours = Math.round(avgResolutionMs / (1000 * 60 * 60));

    const totalActive = await this.db.ticket.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS'] } } });
    const slaCompliance = totalActive > 0 ? Math.round(((totalActive - slaBreached) / totalActive) * 100) : 100;

    return { byStatus, byPriority, slaBreached, slaCompliancePercent: slaCompliance, avgResolutionHours };
  }
}
