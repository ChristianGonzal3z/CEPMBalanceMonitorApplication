import React, { useState } from 'react';

export const DiagnosticComponent: React.FC = () => {
  const [diagnosticos, setDiagnosticos] = useState<string[]>([]);

  const ejecutarDiagnostico = async () => {
    const resultados: string[] = [];
    
    // Probar conectividad básica
    try {
      const response = await fetch('https://oficina.cepm.com.do/balance?Medidor=9065689&btnConsultar=Consultar', {
        method: 'GET',
        mode: 'no-cors' // Para evitar CORS
      });
      resultados.push('✅ Conectividad básica: OK');
    } catch (error) {
      resultados.push('❌ Conectividad básica: Error');
    }

    // Probar proxy local (solo en desarrollo)
    if (import.meta.env.MODE === 'development') {
      try {
        const response = await fetch('/api/balance?Medidor=9065689&btnConsultar=Consultar');
        const text = await response.text();
        if (text.includes('vite.svg') || text.includes('CEPM Balance Monitor Application')) {
          resultados.push('❌ Proxy local: Devuelve HTML de Vite');
        } else if (text.includes('gv')) {
          resultados.push('✅ Proxy local: Funciona correctamente');
        } else {
          resultados.push('⚠️ Proxy local: Respuesta inesperada');
        }
      } catch (error) {
        resultados.push('❌ Proxy local: Error de conexión');
      }
    } else {
      resultados.push('ℹ️ Proxy local: No disponible en producción');
    }

    // Probar proxy CORS (solo en producción)
    if (import.meta.env.MODE === 'production') {
      try {
        const corsProxyUrl = 'https://cors-anywhere.herokuapp.com/https://oficina.cepm.com.do/balance?Medidor=9065689&btnConsultar=Consultar';
        const response = await fetch(corsProxyUrl, {
          headers: {
            'X-Requested-With': 'XMLHttpRequest'
          }
        });
        const text = await response.text();
        if (text.includes('gv')) {
          resultados.push('✅ Proxy CORS: Funciona correctamente');
        } else if (text.includes('cors-anywhere')) {
          resultados.push('⚠️ Proxy CORS: Requiere activación');
        } else {
          resultados.push('❌ Proxy CORS: Error de respuesta');
        }
      } catch (error) {
        resultados.push('❌ Proxy CORS: Error de conexión');
      }
    }

    // Verificar configuración del entorno
    resultados.push(`📍 Entorno: ${import.meta.env.MODE}`);
    resultados.push(`📍 Base URL: ${window.location.origin}`);
    
    setDiagnosticos(resultados);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow mb-8">
      <h2 className="text-xl font-bold mb-4">🔧 Diagnóstico de Conectividad</h2>
      
      <button
        onClick={ejecutarDiagnostico}
        className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700 mb-4"
      >
        Ejecutar Diagnóstico
      </button>

      {diagnosticos.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-bold">Resultados:</h3>
          {diagnosticos.map((diagnostico, index) => (
            <div key={index} className="text-sm font-mono">
              {diagnostico}
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 p-4 bg-blue-50 rounded">
        <h3 className="font-bold mb-2">💡 Soluciones Sugeridas:</h3>
        <ul className="text-sm space-y-1">
          {import.meta.env.MODE === 'production' ? (
            <>
              <li>• En producción, la app usa proxy CORS público</li>
              <li>• Si el proxy CORS falla, se intentará URL directa</li>
              <li>• Los errores de CORS mostrarán datos demo como fallback</li>
              <li>• Para mejor rendimiento, considera implementar un backend</li>
            </>
          ) : (
            <>
              <li>• Si el proxy falla, la app intentará usar la URL directa</li>
              <li>• Los errores de CORS mostrarán datos demo como fallback</li>
              <li>• Verifica que el servidor de desarrollo esté corriendo</li>
              <li>• Reinicia el servidor si hay problemas de proxy</li>
            </>
          )}
        </ul>
      </div>
    </div>
  );
};