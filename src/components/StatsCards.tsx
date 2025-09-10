import React from 'react';
import { Users, CheckCircle, Clock, RefreshCw, AlertCircle, Loader } from 'lucide-react';
import { EstadisticasGeneral } from '../types';

interface StatsCardsProps {
  estadisticas: EstadisticasGeneral;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ estadisticas }) => {
  const formatearTiempo = (fecha?: Date) => {
    if (!fecha) return 'Nunca';
    return fecha.toLocaleString('es-DO', { 
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Contadores</p>
            <p className="text-3xl font-bold text-gray-900">{estadisticas.totalContadores}</p>
          </div>
          <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <Users className="h-6 w-6 text-blue-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Con Balance Consultado</p>
            <p className="text-3xl font-bold text-green-600">{estadisticas.conBalance}</p>
          </div>
          <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
            <CheckCircle className="h-6 w-6 text-green-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Pendientes</p>
            <p className="text-3xl font-bold text-orange-600">{estadisticas.pendientes}</p>
          </div>
          <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
            <Clock className="h-6 w-6 text-orange-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Consultando</p>
            <p className="text-3xl font-bold text-blue-600">{estadisticas.consultando}</p>
          </div>
          <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <Loader className="h-6 w-6 text-blue-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Con Error</p>
            <p className="text-3xl font-bold text-red-600">{estadisticas.conError}</p>
          </div>
          <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
            <AlertCircle className="h-6 w-6 text-red-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Última Consulta</p>
            <p className="text-sm font-medium text-gray-900">
              {formatearTiempo(estadisticas.ultimaConsulta)}
            </p>
          </div>
          <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <RefreshCw className="h-6 w-6 text-blue-600" />
          </div>
        </div>
      </div>
    </div>
  );
};