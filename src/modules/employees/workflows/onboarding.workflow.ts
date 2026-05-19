import { prisma } from '../../../config/database';
import { logAudit } from '../../../shared/utils/audit-logger.util';
import { sendMail, buildWelcomeEmail } from '../../../shared/utils/mailer.util';
import { CreateEmployeeInput } from '../employees.schema';

export interface WorkflowResult {
  success: boolean;
  employeeId: string;
  approvalId: string;
  message: string;
}

export async function runOnboardingWorkflow(
  data: CreateEmployeeInput,
  requestedById: string,
): Promise<WorkflowResult> {
  // 1. Create employee record in ONBOARDING status
  const employee = await prisma.employee.create({
    data: {
      userId: data.userId,
      employeeId: data.employeeId,
      department: data.department,
      position: data.position,
      managerId: data.managerId,
      hireDate: new Date(data.hireDate),
      status: 'ONBOARDING',
    },
    include: { user: true },
  });

  // 2. Create pending workflow approval
  const approval = await prisma.workflowApproval.create({
    data: {
      workflowType: 'ONBOARDING',
      employeeId: employee.id,
      requestedById,
      status: 'PENDING',
    },
  });

  await logAudit({
    userId: requestedById,
    action: 'ONBOARDING_INITIATED',
    resource: 'Employee',
    resourceId: employee.id,
    details: { employeeId: data.employeeId, department: data.department, systemAccess: data.systemAccess },
    prisma,
  });

  return {
    success: true,
    employeeId: employee.id,
    approvalId: approval.id,
    message: 'Onboarding workflow initiated. Awaiting manager approval.',
  };
}

export async function completeOnboarding(
  employeeId: string,
  approvalId: string,
  approverId: string,
  systemAccess: string[],
  equipmentIds: string[],
): Promise<void> {
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    include: { user: true },
  });

  if (!employee) throw new Error('Employee not found');

  // 3. Provision accounts — simulate system access grants
  const provisionedSystems = systemAccess.length > 0 ? systemAccess : ['Email', 'VPN', 'HR Portal'];
  console.log(`[Onboarding] Provisioning systems for ${employee.user.email}: ${provisionedSystems.join(', ')}`);

  // 4. Assign requested equipment
  if (equipmentIds.length > 0) {
    await prisma.asset.updateMany({
      where: { id: { in: equipmentIds }, status: 'AVAILABLE' },
      data: { status: 'ASSIGNED', assignedToId: employee.userId, lastAssignedAt: new Date() },
    });

    for (const assetId of equipmentIds) {
      await prisma.assetHistory.create({
        data: {
          assetId,
          action: 'ASSIGNED_VIA_ONBOARDING',
          performedById: approverId,
          toUserId: employee.userId,
          notes: `Assigned during onboarding of ${employee.employeeId}`,
        },
      });
    }
  }

  // 5. Mark employee as ACTIVE
  await prisma.employee.update({
    where: { id: employeeId },
    data: { status: 'ACTIVE', onboardingCompletedAt: new Date() },
  });

  // 6. Send welcome email
  await sendMail({
    to: employee.user.email,
    subject: 'Welcome to the Team! Your IT Account is Ready',
    html: buildWelcomeEmail({
      name: employee.user.name,
      email: employee.user.email,
      employeeId: employee.employeeId,
      department: employee.department,
      position: employee.position,
      systems: provisionedSystems,
    }),
  });

  // 7. Create welcome notification
  await prisma.notification.create({
    data: {
      userId: employee.userId,
      type: 'ONBOARDING_COMPLETE',
      title: 'Welcome! Onboarding Complete',
      message: `Your account has been set up. Systems provisioned: ${provisionedSystems.join(', ')}`,
      metadata: { systems: provisionedSystems, equipmentCount: equipmentIds.length },
    },
  });

  await logAudit({
    userId: approverId,
    action: 'ONBOARDING_COMPLETED',
    resource: 'Employee',
    resourceId: employeeId,
    details: { systems: provisionedSystems, equipmentIds },
    prisma,
  });
}
