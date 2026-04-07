import { Router } from 'express';
import { BCVScraperService } from '../../infrastructure/scraping/BCVScraperService';
import { GetExchangeRateUseCase } from '../../application/use-cases/GetExchangeRateUseCase';
import { ExchangeRateController } from '../controllers/ExchangeRateController';
import { authMiddleware } from '../../infrastructure/middlewares/authMiddleware';

const scraperService = new BCVScraperService();
const getExchangeRateUseCase = new GetExchangeRateUseCase(scraperService);
const controller = new ExchangeRateController(getExchangeRateUseCase);

export const exchangeRateRouter = Router();

exchangeRateRouter.get(
  '/exchange-rate/:currency',
  authMiddleware,
  controller.getRate,
);
