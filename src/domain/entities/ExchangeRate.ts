export const VALID_CURRENCIES = ['euro', 'yuan', 'lira', 'rublo', 'dolar'] as const;

export type Currency = (typeof VALID_CURRENCIES)[number];

export interface ExchangeRate {
  readonly currency: Currency;
  readonly value: number;
  readonly date: string;
}
