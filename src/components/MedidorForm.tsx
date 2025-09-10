import React, { useState } from 'react';
import { Plus, Upload } from 'lucide-react';

interface MedidorFormProps {
  onAgregar: (medidor: string, nombre?: string) => void;
  onImportarMultiples: (medidores: string[]) => void;
}

export const MedidorForm: React.FC<MedidorFormProps> = ({ onAgregar, onImportarMultiples }) => {
  const [nuevoMedidor, setNuevoMedidor] = useState('');
  const [nombreMedidor, setNombreMedidor] = useState('');
  const [listaMedidores, setListaMedidores] = useState('');

  const handleAgregar = (e: React.FormEvent) => {
    e.preventDefault();
    if (nuevoMedidor.trim()) {
      onAgregar(nuevoMedidor.trim(), nombreMedidor.trim() || undefined);
      setNuevoMedidor('');
      setNombreMedidor('');
    }
  };

  const handleImportar = (e: React.FormEvent) => {
    e.preventDefault();
    const medidores = listaMedidores
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
    
    if (medidores.length > 0) {
      onImportarMultiples(medidores);
      setListaMedidores('');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      {/* Agregar Contador Individual */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <div className="flex items-center mb-4">
          <Plus className="h-5 w-5 text-blue-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900">Agregar Contador</h3>
        </div>
        
        <form onSubmit={handleAgregar} className="space-y-4">
          <div>
            <label htmlFor="medidor" className="block text-sm font-medium text-gray-700 mb-1">
              Número de Contador
            </label>
            <input
              type="text"
              id="medidor"
              value={nuevoMedidor}
              onChange={(e) => setNuevoMedidor(e.target.value)}
              placeholder="9090512"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-1">
              Nombre (Opcional)
            </label>
            <input
              type="text"
              id="nombre"
              value={nombreMedidor}
              onChange={(e) => setNombreMedidor(e.target.value)}
              placeholder="Casa Principal"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <button
            type="submit"
            className="w-full bg-gray-900 text-white py-2 px-4 rounded-md hover:bg-gray-800 transition-colors duration-200 flex items-center justify-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Agregar
          </button>
        </form>
      </div>

      {/* Importar Múltiples */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <div className="flex items-center mb-4">
          <Upload className="h-5 w-5 text-blue-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900">Importar Múltiples</h3>
        </div>
        
        <form onSubmit={handleImportar} className="space-y-4">
          <div>
            <label htmlFor="lista" className="block text-sm font-medium text-gray-700 mb-1">
              Lista de Contadores
            </label>
            <textarea
              id="lista"
              value={listaMedidores}
              onChange={(e) => setListaMedidores(e.target.value)}
              placeholder="9090512&#10;9090513&#10;9090514"
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              Ingresa un número de contador por línea
            </p>
          </div>
          
          <button
            type="submit"
            className="w-full bg-gray-900 text-white py-2 px-4 rounded-md hover:bg-gray-800 transition-colors duration-200 flex items-center justify-center"
          >
            <Upload className="h-4 w-4 mr-2" />
            Importar
          </button>
        </form>
      </div>
    </div>
  );
};