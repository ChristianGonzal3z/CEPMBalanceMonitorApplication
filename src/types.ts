export interface Medidor {
  id: string;
  numero: string;
  nombre?: string;
  estado: 'activo' | 'inactivo' | 'error' | 'consultando';
  ultimaConsulta?: Date;
  balance?: BalanceData;
  error?: ErrorInfo;
  intentos?: number;
}

export interface BalanceData {
  medidor: string;
  fechaBalance: string;
  balance: string;
  lectura: string;
  suspension: string;
  fechaCorte: string;
  timestamp: Date;
}

export interface ErrorInfo {
  type: 'network' | 'timeout' | 'cors' | 'parsing' | 'unknown';
  message: string;
  timestamp: Date;
}

export interface EstadisticasGeneral {
  totalContadores: number;
  conBalance: number;
  pendientes: number;
  consultando: number;
  conError: number;
  ultimaConsulta?: Date;
}