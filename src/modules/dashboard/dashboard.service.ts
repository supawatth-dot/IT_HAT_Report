import { prisma } from '../../config/database';

export class DashboardService {
  async getExecutiveSummary() {
    const [employeeKPIs, assetKPIs, ticketKPIs, securityKPIs, recentActivity] = await Promise.all([
      this.getEmployeeKPIs(),
      this.getAssetKPIs(),
      this.getTicketKPIs(),
      this.getSecurityKPIs(),
      this.getRecentActivity(),
    ]);
    return { employees: employeeKPIs, assets: assetKPIs, tickets: ticketKPIs, security: securityKPIs, recentActivity };
  }

  async getEmployeeKPIs() {
    const [byStatus, total] = await Promise.all([
      prisma.employee.groupBy({ by: ['status'], _count: { id: true } }),
      prisma.employee.count(),
    ]);

    const counts = byStatus.reduce<Record<string, number>>((acc, g) => {
      acc[g.status] = g._count.id;
      return acc;
    }, {});

    return {
      total,
      active: counts['ACTIVE'] ?? 0,
      onboarding: counts['ONBOARDING'] ?? 0,
      offboarding: counts['OFFBOARDING'] ?? 0,
      terminated: counts['TERMINATED'] ?? 0,
    };
  }

  async getAssetKPIs() {
    const [byStatus, byType, totalValue] = await Promise.all([
      prisma.asset.groupBy({ by: ['status'], _count: { id: true } }),
      prisma.asset.groupBy({ by: ['type'], _count: { id: true } }),
      prisma.asset.aggregate({ _sum: { purchaseCost: true }, _count: { id: true } }),
    ]);

    const statusCounts = byStatus.reduce<Record<string, number>>((acc, g) => {
      acc[g.status] = g._count.id;
      return acc;
    }, {});

    const total = totalValue._count.id;
    const assigned = statusCounts['ASSIGNED'] ?? 0;

    return {
      total,
      available: statusCounts['AVAILABLE'] ?? 0,
      assigned,
      maintenance: statusCounts['MAINTENANCE'] ?? 0,
      retired: statusCounts['RETIRED'] ?? 0,
      utilizationPercent: total > 0 ? Math.round((assigned / total) * 100) : 0,
      totalValue: totalValue._sum.purchaseCost ?? 0,
      byType,
    };
  }

  async getTicketKPIs() {
    const [byStatus, byPriority, slaBreached, totalActive, avgResolution] = await Promise.all([
      prisma.ticket.groupBy({ by: ['status'], _count: { id: true } }),
      prisma.ticket.groupBy({ by: ['priority'], _count: { id: true } }),
      prisma.ticket.count({ where: { slaDeadline: { lt: new Date() }, status: { in: ['OPEN', 'IN_PROGRESS'] } } }),
      prisma.ticket.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS'] } } }),
      prisma.ticket.findMany({
        where: { status: 'RESOLVED', resolvedAt: { not: null } },
        select: { createdAt: true, resolvedAt: true },
        take: 50,
        orderBy: { resolvedAt: 'desc' },
      }),
    ]);

    const slaCompliance = totalActive > 0 ? Math.round(((totalActive - slaBreached) / totalActive) * 100) : 100;
    const avgMs = avgResolution.length > 0
      ? avgResolution.reduce((s, t) => s + (t.resolvedAt!.getTime() - t.createdAt.getTime()), 0) / avgResolution.length
      : 0;

    return {
      byStatus: byStatus.reduce<Record<string, number>>((a, g) => { a[g.status] = g._count.id; return a; }, {}),
      byPriority: byPriority.reduce<Record<string, number>>((a, g) => { a[g.priority] = g._count.id; return a; }, {}),
      totalActive,
      slaBreached,
      slaCompliancePercent: slaCompliance,
      avgResolutionHours: Math.round(avgMs / (1000 * 60 * 60)),
    };
  }

  async getSecurityKPIs() {
    const [byRiskLevel, avg, totalUsers, criticalUsers] = await Promise.all([
      prisma.securityProfile.groupBy({ by: ['riskLevel'], _count: { id: true } }),
      prisma.securityProfile.aggregate({ _avg: { riskScore: true } }),
      prisma.user.count({ where: { isActive: true } }),
      prisma.securityProfile.count({ where: { riskLevel: 'CRITICAL' } }),
    ]);

    return {
      byRiskLevel: byRiskLevel.reduce<Record<string, number>>((a, g) => { a[g.riskLevel] = g._count.id; return a; }, {}),
      avgRiskScore: Math.round(avg._avg.riskScore ?? 100),
      totalActiveUsers: totalUsers,
      criticalUsers,
      profiledPercent: totalUsers > 0 ? Math.round((byRiskLevel.reduce((s, g) => s + g._count.id, 0) / totalUsers) * 100) : 0,
    };
  }

  async getRecentActivity() {
    return prisma.auditLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, email: true } } },
    });
  }
}
