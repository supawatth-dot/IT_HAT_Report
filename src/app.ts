import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { config } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import { swaggerSpec } from './config/swagger';
import { apiRouter } from './routes';
import { errorMiddleware } from './shared/middleware/error.middleware';
import { initializeScheduler } from './automation/scheduler';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({ origin: config.cors.origin, credentials: true }));

// Request parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan(config.isDevelopment ? 'dev' : 'combined'));

// Rate limiting
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
}));

// API documentation
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'IT Management API Docs',
  customCss: '.swagger-ui .topbar { display: none }',
}));

// Health check
app.get('/health', (_req, res) => {
  res.json({ success: true, status: 'healthy', version: '1.0.0', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/v1', apiRouter);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// Global error handler
app.use(errorMiddleware);

// Start server
async function bootstrap(): Promise<void> {
  await connectDatabase();
  initializeScheduler();

  const server = app.listen(config.port, () => {
    console.log(`\n🚀 IT Management API running on http://localhost:${config.port}`);
    console.log(`📚 API Docs: http://localhost:${config.port}/api/docs`);
    console.log(`❤️  Health:  http://localhost:${config.port}/health`);
    console.log(`📡 Environment: ${config.env}\n`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`\n[${signal}] Graceful shutdown initiated...`);
    server.close(async () => {
      await disconnectDatabase();
      console.log('Server closed. Goodbye!\n');
      process.exit(0);
    });
    setTimeout(() => { console.error('Forced shutdown after timeout.'); process.exit(1); }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

export { app };
