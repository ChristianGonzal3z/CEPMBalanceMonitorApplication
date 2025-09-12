import { BalanceData, ErrorInfo } from '../types';

export class CEPMService {
  private static readonly BASE_URL = '/api/balance';
  private static readonly DIRECT_URL = 'https://oficina.cepm.com.do/balance';
  private static readonly CORS_PROXY = 'https://cors-anywhere.herokuapp.com/';
  private static readonly TIMEOUT = 10000; // 10 seconds
  private static readonly MAX_RETRIES = 3;
  private static readonly RETRY_DELAY = 1000; // 1 second

  private static isProduction(): boolean {
    return import.meta.env.MODE === 'production';
  }

  static async consultarBalance(medidor: string, retryCount = 0): Promise<BalanceData> {
    // En producción, usar diferentes estrategias
    let urls: string[];
    
    if (this.isProduction()) {
      // En producción: intentar CORS proxy, luego URL directa
      urls = [
        `${this.CORS_PROXY}${this.DIRECT_URL}?Medidor=${medidor}&btnConsultar=Consultar`,
        `${this.DIRECT_URL}?Medidor=${medidor}&btnConsultar=Consultar`
      ];
    } else {
      // En desarrollo: intentar proxy local, luego URL directa
      urls = [
        `${this.BASE_URL}?Medidor=${medidor}&btnConsultar=Consultar`,
        `${this.DIRECT_URL}?Medidor=${medidor}&btnConsultar=Consultar`
      ];
    }
    
    const urlToTry = urls[retryCount % urls.length];
    
    try {
      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.TIMEOUT);

      const entorno = this.isProduction() ? 'PRODUCCIÓN' : 'DESARROLLO';
      console.log(`[${entorno}] Consultando medidor ${medidor} desde: ${urlToTry} (intento ${retryCount + 1})`);
      
      const response = await fetch(urlToTry, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
          'Accept-Encoding': 'gzip, deflate, br',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1'
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status} - ${response.statusText}`);
      }

      const html = await response.text();
      console.log(`Respuesta recibida para medidor ${medidor}:`, html.substring(0, 500));
      
      return this.parseHTMLResponse(html, medidor);
    } catch (error) {
      console.error(`Error consultando medidor ${medidor} (intento ${retryCount + 1}):`, error);
      
      // Retry logic
      if (retryCount < this.MAX_RETRIES - 1) {
        await this.delay(this.RETRY_DELAY * (retryCount + 1)); // Exponential backoff
        return this.consultarBalance(medidor, retryCount + 1);
      }
      
      // After max retries, throw a structured error
      throw this.createStructuredError(error);
    }
  }

  private static parseHTMLResponse(html: string, medidor: string): BalanceData {
    // Detectar si recibimos HTML de Vite/React en lugar de la respuesta de CEPM
    if (html.includes('vite.svg') || html.includes('CEPM Balance Monitor Application') || html.includes('id="root"')) {
      console.error(`Error: Se recibió HTML de Vite en lugar de respuesta CEPM para medidor ${medidor}`);
      throw new Error('Error de proxy: Se recibió HTML de la aplicación en lugar de datos CEPM');
    }

    // Parser para extraer datos del HTML de CEPM
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    const table = doc.getElementById('gv');
    if (!table) {
      // Buscar indicadores de medidor no válido o sin datos
      const bodyText = doc.body?.textContent?.toLowerCase() || '';
      
      if (bodyText.includes('no se encontró') || 
          bodyText.includes('no existe') || 
          bodyText.includes('medidor no válido') ||
          bodyText.includes('error') ||
          html.length < 200) {
        console.log(`Medidor ${medidor} no válido o sin datos. HTML:`, html.substring(0, 300));
        throw new Error('Medidor no válido o sin datos disponibles');
      }
      
      // Si no encontramos la tabla pero tampoco mensajes de error, es un problema de parsing
      console.log(`No se encontró tabla 'gv' para medidor ${medidor}. HTML:`, html.substring(0, 500));
      throw new Error('No se encontró la tabla de resultados en la respuesta');
    }

    const rows = table.querySelectorAll('tr');
    const data: any = {};

    console.log(`Parseando ${rows.length} filas para medidor ${medidor}`);

    rows.forEach((row, index) => {
      const cells = row.querySelectorAll('td');
      if (cells.length === 2) {
        const key = cells[0].textContent?.trim();
        const value = cells[1].textContent?.trim();
        
        console.log(`Fila ${index}: "${key}" = "${value}"`);
        
        switch (key) {
          case 'Medidor':
            data.medidor = value;
            break;
          case 'Fecha del Balance':
            data.fechaBalance = value;
            break;
          case 'Balance':
            data.balance = value;
            break;
          case 'Lectura':
            data.lectura = value;
            break;
          case 'Suspensión al llegar a':
          case 'Suspensi&#243;n al llegar a': // Manejar entidades HTML
            data.suspension = value;
            break;
          case 'Fecha aproximada de corte*':
            data.fechaCorte = value;
            break;
        }
      }
    });

    // Verificar que tenemos los datos necesarios
    if (!data.medidor || !data.balance) {
      console.warn('Datos incompletos parseados:', data);
      throw new Error('Datos incompletos en la respuesta del servidor');
    }

    return {
      medidor: data.medidor || medidor,
      fechaBalance: data.fechaBalance || 'N/A',
      balance: data.balance || 'N/A',
      lectura: data.lectura || 'N/A',
      suspension: data.suspension || 'N/A',
      fechaCorte: data.fechaCorte || 'N/A',
      timestamp: new Date()
    };
  }

  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private static createStructuredError(error: any): ErrorInfo {
    let type: ErrorInfo['type'] = 'unknown';
    let message = 'Error desconocido';

    if (error.name === 'AbortError') {
      type = 'timeout';
      message = 'La consulta excedió el tiempo límite';
    } else if (error.message?.includes('CORS') || error.message?.includes('cors')) {
      type = 'cors';
      message = 'Error de CORS - proxy requerido';
    } else if (error.message?.includes('Failed to fetch') || error.message?.includes('fetch')) {
      type = 'network';
      message = 'Error de conexión de red';
    } else if (error.message?.includes('no válido') || error.message?.includes('sin datos')) {
      type = 'parsing';
      message = 'Medidor no válido o sin datos';
    } else if (error.message?.includes('tabla de resultados')) {
      type = 'parsing';
      message = 'Formato de respuesta inesperado';
    } else if (error.message?.includes('parser') || error.message?.includes('parseando')) {
      type = 'parsing';
      message = 'Error al procesar la respuesta';
    } else if (error.message?.includes('HTTP')) {
      type = 'network';
      message = `Error HTTP: ${error.message}`;
    } else if (error.message?.includes('proxy') || error.message?.includes('Vite')) {
      type = 'cors';
      message = 'Error de proxy: Configuración incorrecta';
    }

    return {
      type,
      message: message,
      timestamp: new Date()
    };
  }

  private static generateMockData(medidor: string): BalanceData {
    // Datos simulados para demo cuando no se puede acceder al endpoint real
    const balances = ['129.5kWh', '245.8kWh', '67.3kWh', '189.2kWh'];
    const lecturas = ['16,766.7kWh', '22,543.1kWh', '8,234.9kWh', '19,876.5kWh'];
    
    const randomBalance = balances[Math.floor(Math.random() * balances.length)];
    const randomLectura = lecturas[Math.floor(Math.random() * lecturas.length)];
    
    const now = new Date();
    const corte = new Date(now.getTime() + (15 + Math.random() * 20) * 24 * 60 * 60 * 1000);

    return {
      medidor: `D${String(Math.floor(Math.random() * 1000000000)).padStart(9, '0')}`,
      fechaBalance: now.toLocaleString('es-DO', { 
        year: 'numeric', 
        month: 'short', 
        day: '2-digit', 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      balance: randomBalance,
      lectura: randomLectura,
      suspension: `${parseFloat(randomLectura) + parseFloat(randomBalance)}kWh`,
      fechaCorte: corte.toLocaleString('es-DO', { 
        year: 'numeric', 
        month: 'short', 
        day: '2-digit', 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      timestamp: now
    };
  }

  // Método público para obtener datos mock (para casos de fallback controlado)
  static generateMockDataForDemo(medidor: string): BalanceData {
    return this.generateMockData(medidor);
  }
}