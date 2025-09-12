import React from 'react';
import { Zap } from 'lucide-react';
import { useMedidores } from './hooks/useMedidores';
import { StatsCards } from './components/StatsCards';
import { MedidorForm } from './components/MedidorForm';
import { ConsultaControles } from './components/ConsultaControles';
import { BalanceTable } from './components/BalanceTable';
import { TestComponent } from './components/TestComponent';
import { DiagnosticComponent } from './components/DiagnosticComponent';
import { ProductionInfo } from './components/ProductionInfo';

function App() {
  const {
    medidores,
    consultando,
    estadisticas,
    agregarMedidor,
    importarMultiples,
    eliminarMedidor,
    consultarTodos,
    consultarIndividual
  } = useMedidores();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <div className="ml-3">
                <h1 className="text-2xl font-bold text-gray-900">Balance CEPM</h1>
                <p className="text-sm text-gray-600">
                  Consulta de balance disponible - {estadisticas.totalContadores} contadores eléctricos
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-green-600 font-medium">Auto-consulta cada hora</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Production Info */}
        <ProductionInfo />

        {/* Diagnostic Component */}
        <DiagnosticComponent />

        {/* Test Component - Temporal */}
        <TestComponent />

        {/* Stats Cards */}
        <StatsCards estadisticas={estadisticas} />

        {/* Forms */}
        <MedidorForm 
          onAgregar={agregarMedidor}
          onImportarMultiples={importarMultiples}
        />

        {/* Controles de Consulta */}
        <ConsultaControles
          consultando={consultando}
          onConsultarTodos={consultarTodos}
        />

        {/* Tabla de Balances */}
        <BalanceTable
          medidores={medidores}
          consultando={consultando}
          onEliminar={eliminarMedidor}
          onConsultarIndividual={consultarIndividual}
        />
      </main>
    </div>
  );
}

export default App;