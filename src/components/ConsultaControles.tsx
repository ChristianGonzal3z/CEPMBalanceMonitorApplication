import React from 'react';
import { RefreshCw, Play, Pause } from 'lucide-react';

interface ConsultaControlesProps {
  autoConsulta: boolean;
  consultando: boolean;
  onToggleAuto: () => void;
  onConsultarTodos: () => void;
}

export const ConsultaControles: React.FC<ConsultaControlesProps> = ({
  autoConsulta,
  consultando,
  onToggleAuto,
  onConsultarTodos
}) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <RefreshCw className="h-5 w-5 text-blue-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900">Consultar Balances</h3>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">Consulta automática cada 5 min</span>
          <button
            onClick={onToggleAuto}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
              autoConsulta ? 'bg-blue-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                autoConsulta ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>
      
      <p className="text-sm text-gray-600 mb-4">
        Consulta balance desde CEPM para todos los contadores registrados.
        {consultando && (
          <span className="block text-blue-600 font-medium mt-1">
            Procesando en lotes de 5 contadores con intervalos de 2 segundos...
          </span>
        )}
      </p>
      
      <button
        onClick={onConsultarTodos}
        disabled={consultando}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center"
      >
        {consultando ? (
          <>
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            Consultando...
          </>
        ) : (
          <>
            <RefreshCw className="h-4 w-4 mr-2" />
            Consultar Todos
          </>
        )}
      </button>
    </div>
  );
};