import axios, { AxiosInstance } from 'axios';
import * as cheerio from 'cheerio';
import https from 'https';
import { Currency, ExchangeRate } from '../../domain/entities/ExchangeRate';
import { IExchangeRateProvider } from '../../domain/interfaces/IExchangeRateProvider';
import { ScrapingError } from '../../domain/errors/DomainError';
import { env } from '../config/env';

/**
 * Implementación concreta de IExchangeRateProvider.
 * Realiza scraping del sitio oficial del BCV usando Axios + Cheerio.
 */
export class BCVScraperService implements IExchangeRateProvider {
  private readonly httpClient: AxiosInstance;

  constructor() {
    this.httpClient = axios.create({
      baseURL: env.BCV_BASE_URL,
      timeout: env.SCRAPING_TIMEOUT_MS,
      // El BCV presenta una cadena de certificados SSL incompleta.
      // Se deshabilita la verificación solo para este agente de scraping.
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'es-VE,es;q=0.9,en-US;q=0.8,en;q=0.7',
        'Accept-Encoding': 'gzip, deflate, br',
        Connection: 'keep-alive',
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      },
    });
  }

  async getRate(currency: Currency): Promise<ExchangeRate> {
    let html: string;

    try {
      const response = await this.httpClient.get<string>('/');
      html = response.data;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error de red desconocido';
      throw new ScrapingError(`No se pudo conectar al BCV: ${message}`);
    }

    return this.parseRate(html, currency);
  }

  private parseRate(html: string, currency: Currency): ExchangeRate {
    const $ = cheerio.load(html);
    const container = $('.view-tipo-de-cambio-oficial-del-bcv');

    if (container.length === 0) {
      throw new ScrapingError('No se encontró el contenedor de tasas de cambio en el HTML del BCV.');
    }

    const currencyBlock = container.find(`#${currency}`);

    if (currencyBlock.length === 0) {
      throw new ScrapingError(`No se encontró el bloque de la moneda "${currency}" en la respuesta del BCV.`);
    }

    const rawValue = currencyBlock.find('strong').first().text().trim();

    if (!rawValue) {
      throw new ScrapingError(`No se pudo extraer el valor numérico para la moneda "${currency}".`);
    }

    const normalizedValue = rawValue.replace(',', '.');
    const parsedValue = parseFloat(normalizedValue);

    if (isNaN(parsedValue)) {
      throw new ScrapingError(`El valor extraído "${rawValue}" no es un número válido.`);
    }

    const value = Math.ceil(parsedValue * 100) / 100;

    const rawDate = container.find('span.date-display-single').first().text().trim();

    if (!rawDate) {
      throw new ScrapingError('No se pudo extraer la fecha de actualización del BCV.');
    }

    return { currency, value, date: rawDate };
  }
}
