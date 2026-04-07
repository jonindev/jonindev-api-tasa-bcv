import { ExpressApp } from './infrastructure/http/ExpressApp';
import { env } from './infrastructure/config/env';

const { app } = new ExpressApp();

const server = app.listen(env.PORT, () => {
  console.log(`✅ Servidor corriendo en modo ${env.NODE_ENV} → http://localhost:${env.PORT}`);
  console.log(`   Health check: http://localhost:${env.PORT}/health`);
  console.log(`   Endpoint:     http://localhost:${env.PORT}/api/v1/exchange-rate/:currency`);
});

const shutdown = (signal: string): void => {
  console.log(`\n⚠️  Señal ${signal} recibida. Cerrando servidor...`);
  server.close(() => {
    console.log('🔴 Servidor cerrado correctamente.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('uncaughtException', (error: Error) => {
  console.error('💥 uncaughtException:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason: unknown) => {
  console.error('💥 unhandledRejection:', reason);
  process.exit(1);
});
