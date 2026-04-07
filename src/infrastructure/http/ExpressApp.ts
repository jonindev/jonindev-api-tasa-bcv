import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env';
import { errorMiddleware, notFoundMiddleware } from '../middlewares/errorMiddleware';
import { exchangeRateRouter } from '../../presentation/routes/exchangeRateRoutes';

export class ExpressApp {
  public readonly app: Application;

  constructor() {
    this.app = express();
    this.applySecurityMiddlewares();
    this.applyBodyParsers();
    this.applyRoutes();
    this.applyErrorHandlers();
  }

  private applySecurityMiddlewares(): void {
    this.app.use(helmet());

    const allowedOrigins = env.ALLOWED_ORIGINS === '*'
      ? '*'
      : env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());

    this.app.use(
      cors({
        origin: allowedOrigins,
        methods: ['GET'],
        allowedHeaders: ['Authorization', 'Content-Type'],
      }),
    );

    this.app.use(
      rateLimit({
        windowMs: env.RATE_LIMIT_WINDOW_MS,
        max: env.RATE_LIMIT_MAX,
        standardHeaders: true,
        legacyHeaders: false,
        message: {
          status: 'error',
          message: 'Demasiadas solicitudes. Por favor, intente de nuevo más tarde.',
        },
      }),
    );
  }

  private applyBodyParsers(): void {
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: false }));
  }

  private applyRoutes(): void {
    this.app.use('/api/v1', exchangeRateRouter);

    this.app.get('/health', (_req, res) => {
      res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
    });
  }

  private applyErrorHandlers(): void {
    this.app.use(notFoundMiddleware);
    this.app.use(errorMiddleware);
  }
}
