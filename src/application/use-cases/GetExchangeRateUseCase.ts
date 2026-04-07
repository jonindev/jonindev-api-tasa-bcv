import { ExchangeRate } from '../../domain/entities/ExchangeRate';
import { IExchangeRateProvider } from '../../domain/interfaces/IExchangeRateProvider';
import { GetExchangeRateDto, GetExchangeRateSchema } from '../dtos/GetExchangeRateDto';

/**
 * Caso de uso: obtener la tasa de cambio para una moneda dada.
 * Depende únicamente de la abstracción IExchangeRateProvider (Principio D de SOLID).
 */
export class GetExchangeRateUseCase {
  constructor(private readonly provider: IExchangeRateProvider) {}

  async execute(input: unknown): Promise<ExchangeRate> {
    const parsed = GetExchangeRateSchema.safeParse(input);

    if (!parsed.success) {
      const message = parsed.error.errors.map((e) => e.message).join('; ');
      const error = new Error(message);
      (error as Error & { statusCode: number }).statusCode = 400;
      throw error;
    }

    const dto: GetExchangeRateDto = parsed.data;
    return this.provider.getRate(dto.currency);
  }
}
