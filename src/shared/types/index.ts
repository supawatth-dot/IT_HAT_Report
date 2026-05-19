export type UserRole = 'ADMIN' | 'IT_STAFF' | 'MANAGER' | 'EMPLOYEE';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type AssetStatus = 'AVAILABLE' | 'ASSIGNED' | 'MAINTENANCE' | 'RETIRED' | 'LOST';
export type AssetType = 'LAPTOP' | 'DESKTOP' | 'MONITOR' | 'PHONE' | 'TABLET' | 'SERVER' | 'LICENSE' | 'OTHER';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type EmployeeStatus = 'ACTIVE' | 'ONBOARDING' | 'OFFBOARDING' | 'TERMINATED';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  name: string;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: unknown;
}

export interface SLAConfig {
  CRITICAL: number; // hours
  HIGH: number;
  MEDIUM: number;
  LOW: number;
}

export const SLA_HOURS: SLAConfig = {
  CRITICAL: 4,
  HIGH: 8,
  MEDIUM: 24,
  LOW: 72,
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
