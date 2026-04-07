import { Currency, ExchangeRate } from '../entities/ExchangeRate';

/**
 * Abstracción del proveedor de tasas de cambio.
 * La capa de Aplicación depende de esta interfaz, nunca de la implementación concreta.
 */
export interface IExchangeRateProvider {
  getRate(currency: Currency): Promise<ExchangeRate>;
}
