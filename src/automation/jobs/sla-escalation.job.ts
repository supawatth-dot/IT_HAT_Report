import { prisma } from '../../config/database';
import { sendMail, buildSLAEscalationEmail } from '../../shared/utils/mailer.util';
import { logAudit } from '../../shared/utils/audit-logger.util';

const PRIORITY_MAP: Record<string, 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'> = {
  LOW: 'MEDIUM',
  MEDIUM: 'HIGH',
  HIGH: 'CRITICAL',
  CRITICAL: 'CRITICAL',
};

export async function escalateOverdueSLATickets(): Promise<void> {
  console.log('[Job] Running SLA escalation check...');

  const overdueTickets = await prisma.ticket.findMany({
    where: {
      slaDeadline: { lt: new Date() },
      status: { in: ['OPEN', 'IN_PROGRESS'] },
    },
    include: {
      createdBy: { select: { name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  if (overdueTickets.length === 0) {
    console.log('[Job] No SLA breaches found.');
    return;
  }

  for (const ticket of overdueTickets) {
    const newPriority = PRIORITY_MAP[ticket.priority];

    await prisma.ticket.update({
      where: { id: ticket.id },
      data: { priority: newPriority, escalatedAt: ticket.escalatedAt ?? new Date() },
    });

    const emailData = {
      ticketNumber: ticket.ticketNumber,
      title: ticket.title,
      priority: newPriority,
      slaDeadline: ticket.slaDeadline!.toLocaleString(),
      createdBy: ticket.createdBy.name,
      assignedTo: (ticket as typeof ticket & { assignedTo?: { name: string } }).assignedTo?.name,
    };

    const notifications: Array<{ userId: string }> = [];

    if ((ticket as typeof ticket & { assignedTo?: { id: string } }).assignedTo?.id) {
      notifications.push({ userId: (ticket as typeof ticket & { assignedTo: { id: string } }).assignedTo.id });
      await sendMail({
        to: (ticket as typeof ticket & { assignedTo: { email: string } }).assignedTo.email,
        subject: `[URGENT] SLA Breach Escalation: ${ticket.ticketNumber}`,
        html: buildSLAEscalationEmail(emailData),
      });
    }

    const managers = await prisma.user.findMany({
      where: { role: { in: ['ADMIN', 'MANAGER'] }, isActive: true },
      select: { id: true, email: true },
    });

    for (const mgr of managers) {
      notifications.push({ userId: mgr.id });
      await sendMail({
        to: mgr.email,
        subject: `[URGENT] SLA Breach Escalation: ${ticket.ticketNumber}`,
        html: buildSLAEscalationEmail(emailData),
      });
    }

    for (const n of notifications) {
      await prisma.notification.create({
        data: {
          userId: n.userId,
          type: 'SLA_BREACH',
          title: `SLA Breach: ${ticket.ticketNumber}`,
          message: `Ticket "${ticket.title}" has breached its SLA deadline. Priority escalated to ${newPriority}.`,
          metadata: { ticketId: ticket.id, ticketNumber: ticket.ticketNumber, newPriority },
        },
      });
    }

    await logAudit({
      action: 'SLA_ESCALATION',
      resource: 'Ticket',
      resourceId: ticket.id,
      details: { ticketNumber: ticket.ticketNumber, fromPriority: ticket.priority, toPriority: newPriority },
      prisma,
    });
  }

  console.log(`[Job] SLA escalation: ${overdueTickets.length} tickets escalated.`);
}
