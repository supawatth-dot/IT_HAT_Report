import { z } from 'zod';

export const createEmployeeSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  employeeId: z.string().min(1, 'Employee ID is required'),
  department: z.string().min(1, 'Department is required'),
  position: z.string().min(1, 'Position is required'),
  managerId: z.string().optional(),
  hireDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  systemAccess: z.array(z.string()).optional().default([]),
  equipment: z.array(z.string().uuid()).optional().default([]),
});

export const updateEmployeeSchema = z.object({
  department: z.string().min(1).optional(),
  position: z.string().min(1).optional(),
  managerId: z.string().optional().nullable(),
  status: z.enum(['ACTIVE', 'ONBOARDING', 'OFFBOARDING', 'TERMINATED']).optional(),
});

export const offboardingSchema = z.object({
  terminationDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  reason: z.string().min(1, 'Reason is required'),
  transferAssetsTo: z.string().uuid().optional(),
});

export const approvalSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  notes: z.string().optional(),
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
export type OffboardingInput = z.infer<typeof offboardingSchema>;
export type ApprovalInput = z.infer<typeof approvalSchema>;
