import { Request, Response, NextFunction } from 'express';
import { GetExchangeRateUseCase } from '../../application/use-cases/GetExchangeRateUseCase';

export class ExchangeRateController {
  constructor(private readonly getExchangeRateUseCase: GetExchangeRateUseCase) {}

  getRate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { currency } = req.params;
      const result = await this.getExchangeRateUseCase.execute({ currency });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}
