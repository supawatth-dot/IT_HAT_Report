import { EmployeesRepository } from './employees.repository';
import { AppError } from '../../shared/middleware/error.middleware';
import { runOnboardingWorkflow, completeOnboarding } from './workflows/onboarding.workflow';
import { runOffboardingWorkflow, completeOffboarding } from './workflows/offboarding.workflow';
import { CreateEmployeeInput, UpdateEmployeeInput, OffboardingInput, ApprovalInput } from './employees.schema';

export class EmployeesService {
  constructor(private readonly repo = new EmployeesRepository()) {}

  async getEmployees(query: Record<string, string>) {
    return this.repo.findAll(query);
  }

  async getEmployeeById(id: string) {
    const employee = await this.repo.findById(id);
    if (!employee) throw new AppError('Employee not found.', 404);
    return employee;
  }

  async createEmployee(data: CreateEmployeeInput, requestedById: string) {
    const existing = await this.repo.findByUserId(data.userId);
    if (existing) throw new AppError('This user already has an employee profile.', 409);

    return runOnboardingWorkflow(data, requestedById);
  }

  async updateEmployee(id: string, data: UpdateEmployeeInput) {
    const employee = await this.repo.findById(id);
    if (!employee) throw new AppError('Employee not found.', 404);
    return this.repo.update(id, data);
  }

  async initiateOffboarding(id: string, data: OffboardingInput, requestedById: string) {
    const employee = await this.repo.findById(id);
    if (!employee) throw new AppError('Employee not found.', 404);
    return runOffboardingWorkflow(id, data, requestedById);
  }

  async approveWorkflow(approvalId: string, approverId: string, data: ApprovalInput) {
    const approval = await this.repo.findApprovalById(approvalId);
    if (!approval) throw new AppError('Approval request not found.', 404);
    if (approval.status !== 'PENDING') throw new AppError('This approval request has already been processed.', 400);

    await this.repo.updateApproval(approvalId, {
      status: data.status,
      approverId,
      notes: data.notes,
    });

    if (data.status === 'APPROVED') {
      const emp = approval as typeof approval & { employee: { id: string } };
      if (approval.workflowType === 'ONBOARDING') {
        await completeOnboarding(emp.employee.id, approvalId, approverId, [], []);
      } else if (approval.workflowType === 'OFFBOARDING') {
        await completeOffboarding(emp.employee.id, approverId, new Date().toISOString());
      }
    }

    return { message: `Workflow ${data.status.toLowerCase()} successfully.` };
  }

  async getApprovalsByEmployee(employeeId: string) {
    return this.repo.findApprovalsByEmployee(employeeId);
  }
}
