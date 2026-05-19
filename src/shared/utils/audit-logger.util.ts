import { PrismaClient } from '@prisma/client';

interface AuditLogParams {
  userId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  prisma: PrismaClient;
}

export async function logAudit(params: AuditLogParams): Promise<void> {
  try {
    await params.prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        resource: params.resource,
        resourceId: params.resourceId ?? null,
        details: params.details ?? null,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (error) {
    // Audit logging should never break core functionality
    console.error('Failed to write audit log:', error);
  }
}
