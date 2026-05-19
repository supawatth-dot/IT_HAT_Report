import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './env';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'IT Management System API',
      version: '1.0.0',
      description:
        'Enterprise IT Management System - Comprehensive API for managing employees, assets, tickets, and security profiles',
      contact: {
        name: 'IT Management Support',
        email: 'support@company.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${config.port}/api/v1`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT Bearer token',
        },
      },
      schemas: {
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: { type: 'object' },
            message: { type: 'string' },
            errors: { type: 'object' },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: { type: 'integer' },
            limit: { type: 'integer' },
            total: { type: 'integer' },
            totalPages: { type: 'integer' },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            email: { type: 'string', format: 'email' },
            name: { type: 'string' },
            role: { type: 'string', enum: ['ADMIN', 'IT_STAFF', 'MANAGER', 'EMPLOYEE'] },
            department: { type: 'string' },
            isActive: { type: 'boolean' },
            mfaEnabled: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Employee: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            employeeId: { type: 'string' },
            department: { type: 'string' },
            position: { type: 'string' },
            managerId: { type: 'string' },
            hireDate: { type: 'string', format: 'date' },
            status: {
              type: 'string',
              enum: ['ACTIVE', 'ONBOARDING', 'OFFBOARDING', 'TERMINATED'],
            },
          },
        },
        Asset: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            assetTag: { type: 'string' },
            name: { type: 'string' },
            type: {
              type: 'string',
              enum: ['LAPTOP', 'DESKTOP', 'MONITOR', 'PHONE', 'TABLET', 'SERVER', 'LICENSE', 'OTHER'],
            },
            status: {
              type: 'string',
              enum: ['AVAILABLE', 'ASSIGNED', 'MAINTENANCE', 'RETIRED', 'LOST'],
            },
            warrantyExpiryDate: { type: 'string', format: 'date' },
          },
        },
        Ticket: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            ticketNumber: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            category: {
              type: 'string',
              enum: ['HARDWARE', 'SOFTWARE', 'NETWORK', 'ACCESS', 'SECURITY', 'OTHER'],
            },
            priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
            status: { type: 'string', enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] },
            slaDeadline: { type: 'string', format: 'date-time' },
          },
        },
        SecurityProfile: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            mfaEnabled: { type: 'boolean' },
            passwordAge: { type: 'integer' },
            phishingExposureCount: { type: 'integer' },
            deviceCompliance: { type: 'boolean' },
            riskScore: { type: 'integer', minimum: 0, maximum: 100 },
            riskLevel: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8 },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['email', 'password', 'name'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8 },
            name: { type: 'string' },
            role: { type: 'string', enum: ['ADMIN', 'IT_STAFF', 'MANAGER', 'EMPLOYEE'] },
            department: { type: 'string' },
          },
        },
      },
    },
    security: [{ BearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Authentication and authorization endpoints' },
      { name: 'Employees', description: 'Employee management and workflows' },
      { name: 'Assets', description: 'IT asset management' },
      { name: 'Tickets', description: 'IT support ticket management' },
      { name: 'Security', description: 'Security profile and risk assessment' },
      { name: 'Dashboard', description: 'Executive dashboard and KPIs' },
    ],
  },
  apis: ['./src/modules/**/*.controller.ts', './src/modules/**/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
