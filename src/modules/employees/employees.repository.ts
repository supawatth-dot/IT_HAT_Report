import { PrismaClient, Employee, EmployeeStatus, WorkflowApproval } from '@prisma/client';
import { prisma } from '../../config/database';
import { parsePagination, buildPaginatedResult } from '../../shared/utils/pagination.util';
import { PaginatedResult } from '../../shared/types';

interface EmployeeFilter {
  department?: string;
  status?: EmployeeStatus;
  page?: string | number;
  limit?: string | number;
}

export class EmployeesRepository {
  constructor(private readonly db: PrismaClient = prisma) {}

  async findAll(filter: EmployeeFilter): Promise<PaginatedResult<unknown>> {
    const { skip, take, page, limit } = parsePagination(filter);
    const where: Record<string, unknown> = {};
    if (filter.department) where['department'] = filter.department;
    if (filter.status) where['status'] = filter.status;

    const [data, total] = await Promise.all([
      this.db.employee.findMany({
        where,
        skip,
        take,
        include: {
          user: { select: { id: true, email: true, name: true, role: true, isActive: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.db.employee.count({ where }),
    ]);
    return buildPaginatedResult(data, total, page, limit);
  }

  async findById(id: string): Promise<Employee | null> {
    return this.db.employee.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, name: true, role: true, department: true, isActive: true, mfaEnabled: true } },
        workflowApprovals: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            requestedBy: { select: { name: true, email: true } },
            approver: { select: { name: true, email: true } },
          },
        },
      },
    }) as Promise<Employee | null>;
  }

  async findByUserId(userId: string): Promise<Employee | null> {
    return this.db.employee.findUnique({ where: { userId } });
  }

  async create(data: {
    userId: string;
    employeeId: string;
    department: string;
    position: string;
    managerId?: string;
    hireDate: Date;
  }): Promise<Employee> {
    return this.db.employee.create({ data, include: { user: true } }) as Promise<Employee>;
  }

  async update(id: string, data: Partial<{
    department: string;
    position: string;
    managerId: string | null;
    status: EmployeeStatus;
    terminationDate: Date;
    offboardingStartedAt: Date;
    onboardingCompletedAt: Date;
  }>): Promise<Employee> {
    return this.db.employee.update({ where: { id }, data, include: { user: true } }) as Promise<Employee>;
  }

  async createApproval(data: {
    workflowType: 'ONBOARDING' | 'OFFBOARDING' | 'ASSET_REQUEST';
    employeeId: string;
    requestedById: string;
  }): Promise<WorkflowApproval> {
    return this.db.workflowApproval.create({ data });
  }

  async updateApproval(approvalId: string, data: {
    status: 'APPROVED' | 'REJECTED';
    approverId: string;
    notes?: string;
  }): Promise<WorkflowApproval> {
    return this.db.workflowApproval.update({
      where: { id: approvalId },
      data: { status: data.status, approverId: data.approverId, notes: data.notes },
    });
  }

  async findApprovalById(approvalId: string): Promise<WorkflowApproval | null> {
    return this.db.workflowApproval.findUnique({
      where: { id: approvalId },
      include: {
        employee: { include: { user: true } },
        requestedBy: { select: { name: true, email: true } },
        approver: { select: { name: true, email: true } },
      },
    }) as Promise<WorkflowApproval | null>;
  }

  async findApprovalsByEmployee(employeeId: string): Promise<WorkflowApproval[]> {
    return this.db.workflowApproval.findMany({
      where: { employeeId },
      orderBy: { createdAt: 'desc' },
      include: {
        requestedBy: { select: { name: true, email: true } },
        approver: { select: { name: true, email: true } },
      },
    }) as Promise<WorkflowApproval[]>;
  }
}
