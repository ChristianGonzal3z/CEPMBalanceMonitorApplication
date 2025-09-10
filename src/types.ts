export interface Medidor {
  id: string;
  numero: string;
  nombre?: string;
  estado: 'activo' | 'inactivo' | 'error';
  ultimaConsulta?: Date;
  balance?: BalanceData;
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

export interface EstadisticasGeneral {
  totalContadores: number;
  conBalance: number;
  pendientes: number;
  ultimaConsulta?: Date;
}