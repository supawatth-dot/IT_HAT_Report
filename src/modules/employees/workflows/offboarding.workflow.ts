import { prisma } from '../../../config/database';
import { logAudit } from '../../../shared/utils/audit-logger.util';
import { sendMail, buildOffboardingEmail } from '../../../shared/utils/mailer.util';
import { OffboardingInput } from '../employees.schema';

export interface OffboardingResult {
  success: boolean;
  employeeId: string;
  approvalId: string;
  message: string;
}

export async function runOffboardingWorkflow(
  employeeId: string,
  data: OffboardingInput,
  requestedById: string,
): Promise<OffboardingResult> {
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    include: { user: true },
  });

  if (!employee) throw new Error('Employee not found');
  if (employee.status === 'TERMINATED') throw new Error('Employee is already terminated');

  // 1. Update status to OFFBOARDING
  await prisma.employee.update({
    where: { id: employeeId },
    data: { status: 'OFFBOARDING', offboardingStartedAt: new Date() },
  });

  // 2. Create pending approval
  const approval = await prisma.workflowApproval.create({
    data: {
      workflowType: 'OFFBOARDING',
      employeeId,
      requestedById,
      status: 'PENDING',
      notes: `Reason: ${data.reason}. Termination date: ${data.terminationDate}`,
    },
  });

  // 3. Send notification to employee
  await sendMail({
    to: employee.user.email,
    subject: 'Offboarding Process Initiated',
    html: buildOffboardingEmail({
      name: employee.user.name,
      email: employee.user.email,
      terminationDate: new Date(data.terminationDate).toLocaleDateString(),
      assetTransferTo: data.transferAssetsTo,
    }),
  });

  await logAudit({
    userId: requestedById,
    action: 'OFFBOARDING_INITIATED',
    resource: 'Employee',
    resourceId: employeeId,
    details: { reason: data.reason, terminationDate: data.terminationDate },
    prisma,
  });

  return {
    success: true,
    employeeId,
    approvalId: approval.id,
    message: 'Offboarding workflow initiated. Awaiting approval.',
  };
}

export async function completeOffboarding(
  employeeId: string,
  approverId: string,
  terminationDate: string,
  transferAssetsTo?: string,
): Promise<void> {
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    include: { user: true },
  });

  if (!employee) throw new Error('Employee not found');

  // 4. Revoke all system access (simulation)
  console.log(`[Offboarding] Revoking all system access for ${employee.user.email}`);
  await prisma.user.update({
    where: { id: employee.userId },
    data: { isActive: false },
  });

  // 5. Unassign all assets
  const assignedAssets = await prisma.asset.findMany({
    where: { assignedToId: employee.userId },
  });

  for (const asset of assignedAssets) {
    await prisma.asset.update({
      where: { id: asset.id },
      data: {
        status: transferAssetsTo ? 'ASSIGNED' : 'AVAILABLE',
        assignedToId: transferAssetsTo ?? null,
        lastAssignedAt: transferAssetsTo ? new Date() : asset.lastAssignedAt,
      },
    });

    await prisma.assetHistory.create({
      data: {
        assetId: asset.id,
        action: 'UNASSIGNED_VIA_OFFBOARDING',
        performedById: approverId,
        fromUserId: employee.userId,
        toUserId: transferAssetsTo ?? null,
        notes: `Unassigned during offboarding of ${employee.employeeId}`,
      },
    });
  }

  // 6. Close open tickets assigned to this user
  await prisma.ticket.updateMany({
    where: { assignedToId: employee.userId, status: { in: ['OPEN', 'IN_PROGRESS'] } },
    data: { assignedToId: null, status: 'OPEN' },
  });

  // 7. Finalize employee record
  await prisma.employee.update({
    where: { id: employeeId },
    data: {
      status: 'TERMINATED',
      terminationDate: new Date(terminationDate),
    },
  });

  await prisma.notification.create({
    data: {
      userId: approverId,
      type: 'OFFBOARDING_COMPLETE',
      title: 'Offboarding Completed',
      message: `Employee ${employee.user.name} (${employee.employeeId}) has been offboarded. ${assignedAssets.length} assets returned.`,
      metadata: { assetsReturned: assignedAssets.length, transferredTo: transferAssetsTo },
    },
  });

  await logAudit({
    userId: approverId,
    action: 'OFFBOARDING_COMPLETED',
    resource: 'Employee',
    resourceId: employeeId,
    details: { assetsUnassigned: assignedAssets.length, transferAssetsTo, terminationDate },
    prisma,
  });
}
