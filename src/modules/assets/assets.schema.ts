import { z } from 'zod';

export const createAssetSchema = z.object({
  assetTag: z.string().min(1, 'Asset tag is required'),
  name: z.string().min(1, 'Asset name is required'),
  type: z.enum(['LAPTOP', 'DESKTOP', 'MONITOR', 'PHONE', 'TABLET', 'SERVER', 'LICENSE', 'OTHER']),
  brand: z.string().optional(),
  model: z.string().optional(),
  serialNumber: z.string().optional(),
  purchaseDate: z.string().optional(),
  warrantyExpiryDate: z.string().optional(),
  purchaseCost: z.number().positive().optional(),
  vendor: z.string().optional(),
  notes: z.string().optional(),
});

export const updateAssetSchema = createAssetSchema.partial().extend({
  status: z.enum(['AVAILABLE', 'ASSIGNED', 'MAINTENANCE', 'RETIRED', 'LOST']).optional(),
});

export const assignAssetSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  notes: z.string().optional(),
});

export const assetFilterSchema = z.object({
  type: z.enum(['LAPTOP', 'DESKTOP', 'MONITOR', 'PHONE', 'TABLET', 'SERVER', 'LICENSE', 'OTHER']).optional(),
  status: z.enum(['AVAILABLE', 'ASSIGNED', 'MAINTENANCE', 'RETIRED', 'LOST']).optional(),
  assignedToId: z.string().uuid().optional(),
  warrantyExpiringSoon: z.string().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export type CreateAssetInput = z.infer<typeof createAssetSchema>;
export type UpdateAssetInput = z.infer<typeof updateAssetSchema>;
export type AssignAssetInput = z.infer<typeof assignAssetSchema>;
