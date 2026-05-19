import { z } from 'zod';

export const updateSecurityProfileSchema = z.object({
  mfaEnabled: z.boolean().optional(),
  lastPasswordChange: z.string().datetime().optional(),
  phishingExposureCount: z.number().int().min(0).optional(),
  deviceCompliance: z.boolean().optional(),
});

export const securityFilterSchema = z.object({
  riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  department: z.string().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export const updateRemediationSchema = z.object({
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']),
});

export type UpdateSecurityProfileInput = z.infer<typeof updateSecurityProfileSchema>;
export type UpdateRemediationInput = z.infer<typeof updateRemediationSchema>;
