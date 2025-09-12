import React, { useState } from 'react';
import { CEPMService } from '../services/cepmService';

export const TestComponent: React.FC = () => {
  const [resultado, setResultado] = useState<any>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const probarConsulta = async () => {
    setCargando(true);
    setError(null);
    setResultado(null);

    try {
      const balance = await CEPMService.consultarBalance('9065689');
      setResultado(balance);
    } catch (err: any) {
      setError(err.message || 'Error desconocido');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Prueba de Consulta CEPM</h2>
      
      <button
        onClick={probarConsulta}
        disabled={cargando}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {cargando ? 'Consultando...' : 'Probar Consulta'}
      </button>

      {cargando && (
        <div className="mt-4 text-blue-600">Consultando medidor 9065689...</div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-red-100 text-red-700 rounded">
          <strong>Error:</strong> {error}
        </div>
      )}

      {resultado && (
        <div className="mt-4 p-4 bg-green-100 text-green-700 rounded">
          <h3 className="font-bold mb-2">Resultado:</h3>
          <pre className="text-sm">{JSON.stringify(resultado, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};