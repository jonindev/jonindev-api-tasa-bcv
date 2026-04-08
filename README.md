# API Tasa BCV

API REST para consultar las tasas de cambio oficiales del **Banco Central de Venezuela (BCV)** en tiempo real.

## Características

- Tasas de cambio en tiempo real (dólar, euro, yuan, lira, rublo)
- Autenticación mediante JWT
- Arquitectura limpia (Clean Architecture) con principios SOLID
- Rate limiting, CORS restrictivo y cabeceras de seguridad (Helmet)
- TypeScript estricto en toda la base de código

## Stack tecnológico

| Tecnología | Propósito |
|---|---|
| Node.js + Express | Servidor HTTP |
| TypeScript (strict) | Tipado estático |
| Axios + Cheerio | Web scraping del BCV |
| jsonwebtoken | Autenticación JWT |
| Zod | Validación de parámetros |
| Helmet | Seguridad de cabeceras HTTP |
| express-rate-limit | Protección contra fuerza bruta |
| cors | Control de orígenes |

## Estructura del proyecto

```
src/
├── domain/                              # Núcleo — sin dependencias externas
│   ├── entities/ExchangeRate.ts         # Entidad + tipo Currency
│   ├── interfaces/IExchangeRateProvider.ts
│   └── errors/DomainError.ts
├── application/                         # Casos de uso y DTOs
│   ├── dtos/GetExchangeRateDto.ts
│   └── use-cases/GetExchangeRateUseCase.ts
├── infrastructure/                      # Detalles técnicos
│   ├── config/env.ts                    # Validación de variables de entorno
│   ├── scraping/BCVScraperService.ts    # Implementación del scraper
│   ├── http/ExpressApp.ts               # Configuración de Express
│   └── middlewares/
│       ├── authMiddleware.ts            # Verificación JWT
│       └── errorMiddleware.ts           # Manejador global de errores
└── presentation/                        # Interfaz HTTP
    ├── controllers/ExchangeRateController.ts
    └── routes/exchangeRateRoutes.ts
```

---

## Instalación y configuración

### Prerrequisitos

- Node.js >= 18
- npm >= 9

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/api-tasa-bcv.git
cd api-tasa-bcv
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env
```

Editar el archivo `.env` con los valores correspondientes:

```env
NODE_ENV=development
PORT=3000
JWT_SECRET=tu_clave_secreta_de_minimo_32_caracteres
ALLOWED_ORIGINS=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
BCV_BASE_URL=https://bcv.org.ve/
SCRAPING_TIMEOUT_MS=10000
```

> **Importante:** `JWT_SECRET` debe tener mínimo 32 caracteres. Genera una clave segura con:
> ```bash
> node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
> ```

### 4. Ejecutar el servidor

**Modo desarrollo (hot-reload):**
```bash
npm run dev
```

**Modo producción:**
```bash
npm run build
npm start
```

El servidor estará disponible en `http://localhost:3000`.

---

## Autenticación

Todos los endpoints protegidos requieren un token JWT válido en el header `Authorization`.

### Formato del header

```
Authorization: Bearer <token>
```

### Generar un token de prueba

```bash
node -e "
const jwt = require('jsonwebtoken');
const token = jwt.sign(
  { sub: 'test-user', role: 'user' },
  'TU_JWT_SECRET',
  { expiresIn: '24h' }
);
console.log(token);
"
```

---

## Endpoints

### Health Check

Verifica que el servidor esté activo. No requiere autenticación.

```
GET /health
```

**Respuesta:**
```json
{
  "status": "ok",
  "timestamp": "2026-04-07T12:00:00.000Z"
}
```

---

### Obtener tasa de cambio

```
GET /api/v1/exchange-rate/:currency
```

**Requiere autenticación JWT.**

#### Parámetros de ruta

| Parámetro | Tipo | Requerido | Valores permitidos |
|---|---|---|---|
| `currency` | `string` | Sí | `dolar`, `euro`, `yuan`, `lira`, `rublo` |

#### Ejemplos de petición

**cURL:**
```bash
curl -X GET \
  http://localhost:3000/api/v1/exchange-rate/dolar \
  -H "Authorization: Bearer <tu_token_jwt>"
```

**JavaScript (fetch):**
```javascript
const response = await fetch('http://localhost:3000/api/v1/exchange-rate/dolar', {
  headers: {
    'Authorization': 'Bearer <tu_token_jwt>'
  }
});
const data = await response.json();
console.log(data);
```

**Python (requests):**
```python
import requests

headers = {'Authorization': 'Bearer <tu_token_jwt>'}
response = requests.get(
    'http://localhost:3000/api/v1/exchange-rate/dolar',
    headers=headers
)
print(response.json())
```

#### Respuesta exitosa — `200 OK`

```json
{
  "currency": "dolar",
  "value": 95.43,
  "date": "Viernes, 05 Abril 2026"
}
```

| Campo | Tipo | Descripción |
|---|---|---|
| `currency` | `string` | Moneda consultada |
| `value` | `number` | Tasa oficial redondeada hacia arriba (ceiling) a 2 decimales |
| `date` | `string` | Fecha de publicación de la tasa según el BCV |

---

## Referencia de respuestas de error

### `400 Bad Request` — Moneda inválida

Se retorna cuando el parámetro `currency` no es uno de los valores permitidos.

```json
{
  "status": "error",
  "message": "Moneda inválida. Los valores permitidos son: euro, yuan, lira, rublo, dolar."
}
```

### `401 Unauthorized` — Token ausente

```json
{
  "status": "error",
  "message": "Token de autenticación requerido. Use el header: Authorization: Bearer <token>"
}
```

### `401 Unauthorized` — Token inválido o expirado

```json
{
  "status": "error",
  "message": "Token inválido o con firma incorrecta."
}
```

```json
{
  "status": "error",
  "message": "El token ha expirado."
}
```

### `404 Not Found` — Ruta no encontrada

```json
{
  "status": "error",
  "message": "Ruta no encontrada: GET /api/v1/ruta-inexistente"
}
```

### `429 Too Many Requests` — Rate limit excedido

```json
{
  "status": "error",
  "message": "Demasiadas solicitudes. Por favor, intente de nuevo más tarde."
}
```

### `502 Bad Gateway` — Error de scraping

Se retorna cuando no es posible obtener los datos del BCV (el sitio no responde, cambió su estructura HTML, etc.).

```json
{
  "status": "error",
  "message": "Error al obtener datos del BCV: <detalle del error>"
}
```

---

## Monedas disponibles

| Valor del parámetro | Moneda |
|---|---|
| `dolar` | Dólar estadounidense (USD) |
| `euro` | Euro (EUR) |
| `yuan` | Yuan chino (CNY) |
| `lira` | Lira turca (TRY) |
| `rublo` | Rublo ruso (RUB) |

---

## Variables de entorno

| Variable | Requerida | Default | Descripción |
|---|---|---|---|
| `NODE_ENV` | No | `development` | Entorno de ejecución (`development`, `production`, `test`) |
| `PORT` | No | `3000` | Puerto del servidor HTTP |
| `JWT_SECRET` | **Sí** | — | Clave secreta para firmar/verificar tokens JWT (mínimo 32 chars) |
| `ALLOWED_ORIGINS` | No | `*` | Orígenes CORS permitidos (separados por coma) |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` | Ventana de tiempo para el rate limit en ms (default: 15 min) |
| `RATE_LIMIT_MAX` | No | `100` | Máximo de peticiones por ventana por IP |
| `BCV_BASE_URL` | No | `https://bcv.org.ve/` | URL base del sitio del BCV |
| `SCRAPING_TIMEOUT_MS` | No | `10000` | Timeout de la petición de scraping en ms |

---

## Notas técnicas

### Transformación del valor

El valor numérico extraído del HTML del BCV se procesa de la siguiente manera:

1. Se reemplaza la coma decimal (`,`) por un punto (`.`)
2. Se convierte a `float`
3. Se aplica **redondeo hacia arriba** (_ceiling_) a 2 decimales:
   ```
   value = Math.ceil(rawValue * 100) / 100
   ```

### SSL del BCV

El servidor `bcv.org.ve` presenta una cadena de certificados SSL incompleta. El cliente HTTP del scraper utiliza `rejectUnauthorized: false` en su `httpsAgent` exclusivamente para esta conexión. Esto no afecta a ninguna otra comunicación de la API.

### Rate limiting

La API limita las peticiones por IP. Por defecto: **100 peticiones cada 15 minutos**. Al exceder el límite, el cliente recibirá un `429 Too Many Requests` y deberá esperar hasta que la ventana de tiempo se reinicie (el header `RateLimit-Reset` indica cuándo).

---

## Licencia

Este proyecto está licenciado bajo los términos de la **GNU Affero General Public License v3.0 (AGPL-3.0)**.

Puedes usar, estudiar, modificar y distribuir el código libremente. Cualquier trabajo derivado — incluyendo servicios que usen este código en un servidor — debe publicar su código fuente bajo esta misma licencia. Consulta el archivo [LICENSE](./LICENSE) para los términos completos.

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
