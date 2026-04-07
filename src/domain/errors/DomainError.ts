export class DomainError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'DomainError';
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class InvalidCurrencyError extends DomainError {
  constructor(currency: string) {
    super(
      `Moneda inválida: "${currency}". Los valores permitidos son: euro, yuan, lira, rublo, dolar.`,
      400,
    );
    this.name = 'InvalidCurrencyError';
  }
}

export class ScrapingError extends DomainError {
  constructor(message: string) {
    super(`Error al obtener datos del BCV: ${message}`, 502);
    this.name = 'ScrapingError';
  }
}
