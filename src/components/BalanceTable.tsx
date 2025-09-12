import React, { useState } from 'react';
import { Search, RefreshCw, Trash2, Zap, AlertCircle, Loader } from 'lucide-react';
import { Medidor } from '../types';

interface BalanceTableProps {
  medidores: Medidor[];
  consultando: boolean;
  onEliminar: (id: string) => void;
  onConsultarIndividual: (medidor: string) => void;
}

export const BalanceTable: React.FC<BalanceTableProps> = ({
  medidores,
  consultando,
  onEliminar,
  onConsultarIndividual
}) => {
  const [busqueda, setBusqueda] = useState('');

  const medidoresFiltrados = medidores.filter(medidor =>
    medidor.numero.toLowerCase().includes(busqueda.toLowerCase()) ||
    medidor.nombre?.toLowerCase().includes(busqueda.toLowerCase())
  );

  const obtenerEstadoColor = (estado: Medidor['estado']) => {
    switch (estado) {
      case 'activo':
        return 'bg-green-100 text-green-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'consultando':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const obtenerEstadoTexto = (estado: Medidor['estado']) => {
    switch (estado) {
      case 'activo':
        return 'Consultado';
      case 'error':
        return 'Error';
      case 'consultando':
        return 'Consultando...';
      default:
        return 'Pendiente';
    }
  };

  const obtenerEstadoIcono = (estado: Medidor['estado']) => {
    switch (estado) {
      case 'consultando':
        return <Loader className="h-3 w-3 animate-spin" />;
      case 'error':
        return <AlertCircle className="h-3 w-3" />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Zap className="h-5 w-5 text-blue-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">Balance de Contadores</h3>
          </div>
          <p className="text-sm text-gray-500">
            Balance disponible en kWh consultado desde www.oficina.cepm.com.do/balance
          </p>
        </div>
        
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar contador..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Número de Contador
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Balance Disponible
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Última Consulta
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {medidoresFiltrados.map((medidor) => (
              <tr key={medidor.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{medidor.numero}</div>
                    {medidor.nombre && (
                      <div className="text-sm text-gray-500">{medidor.nombre}</div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className={`text-sm font-medium ${medidor.error?.type === 'cors' || medidor.error?.type === 'network' ? 'text-orange-600' : 'text-green-600'}`}>
                    {medidor.balance?.balance || 'N/A'}
                    {medidor.error?.type === 'cors' || medidor.error?.type === 'network' ? ' (demo)' : ''}
                  </div>
                  {medidor.balance?.lectura && (
                    <div className="text-sm text-gray-500">
                      Lectura: {medidor.balance.lectura}
                    </div>
                  )}
                  {medidor.balance?.suspension && medidor.balance.suspension !== 'N/A' && (
                    <div className="text-xs text-gray-400">
                      Suspensión: {medidor.balance.suspension}
                    </div>
                  )}
                  {medidor.balance?.fechaCorte && medidor.balance.fechaCorte !== 'N/A' && (
                    <div className="text-xs text-red-500">
                      Corte: {medidor.balance.fechaCorte}
                    </div>
                  )}
                  {medidor.balance?.fechaBalance && medidor.balance.fechaBalance !== 'N/A' && (
                    <div className="text-xs text-gray-400">
                      Actualizado: {medidor.balance.fechaBalance}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {medidor.ultimaConsulta
                    ? medidor.ultimaConsulta.toLocaleString('es-DO', { 
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    : 'Nunca'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full items-center gap-1 ${obtenerEstadoColor(medidor.estado)}`}>
                    {obtenerEstadoIcono(medidor.estado)}
                    {obtenerEstadoTexto(medidor.estado)}
                  </span>
                  {medidor.error && (
                    <div className="text-xs mt-1" title={medidor.error.message}>
                      {medidor.error.type === 'cors' || medidor.error.type === 'network' ? (
                        <span className="text-orange-600">Datos demo (CORS/Red)</span>
                      ) : medidor.error.message.includes('no válido') || medidor.error.message.includes('sin datos') ? (
                        <span className="text-gray-500">Medidor no válido</span>
                      ) : (
                        <span className="text-red-600">Error: {medidor.error.message}</span>
                      )}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    onClick={() => onConsultarIndividual(medidor.numero)}
                    disabled={medidor.estado === 'consultando'}
                    title={`Consultar balance del medidor ${medidor.numero}`}
                    aria-label={`Consultar balance del medidor ${medidor.numero}`}
                    className="text-blue-600 hover:text-blue-900 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`h-4 w-4 ${medidor.estado === 'consultando' ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    onClick={() => onEliminar(medidor.id)}
                    title={`Eliminar medidor ${medidor.numero}`}
                    aria-label={`Eliminar medidor ${medidor.numero}`}
                    className="text-red-600 hover:text-red-900"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {medidoresFiltrados.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            {busqueda ? 'No se encontraron contadores que coincidan con la búsqueda' : 'No hay contadores registrados'}
          </div>
        )}
      </div>
    </div>
  );
};