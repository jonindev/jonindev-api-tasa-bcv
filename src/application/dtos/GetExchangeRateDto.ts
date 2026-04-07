import { z } from 'zod';
import { VALID_CURRENCIES } from '../../domain/entities/ExchangeRate';

export const GetExchangeRateSchema = z.object({
  currency: z.enum(VALID_CURRENCIES, {
    errorMap: () => ({
      message: `Moneda inválida. Los valores permitidos son: ${VALID_CURRENCIES.join(', ')}.`,
    }),
  }),
});

export type GetExchangeRateDto = z.infer<typeof GetExchangeRateSchema>;
