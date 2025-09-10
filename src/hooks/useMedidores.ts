import { useState, useEffect, useCallback } from 'react';
import { Medidor, BalanceData, EstadisticasGeneral } from '../types';
import { CEPMService } from '../services/cepmService';

export const useMedidores = () => {
  const [medidores, setMedidores] = useState<Medidor[]>([]);
  const [consultando, setConsultando] = useState(false);
  const [autoConsulta, setAutoConsulta] = useState(false);
  const [ultimaConsulta, setUltimaConsulta] = useState<Date | undefined>();

  // Cargar medidores del localStorage al iniciar
  useEffect(() => {
    const medidoresGuardados = localStorage.getItem('cepm-medidores');
    if (medidoresGuardados) {
      try {
        const parsed = JSON.parse(medidoresGuardados);
        setMedidores(parsed.map((m: any) => ({
          ...m,
          ultimaConsulta: m.ultimaConsulta ? new Date(m.ultimaConsulta) : undefined,
          balance: m.balance ? {
            ...m.balance,
            timestamp: new Date(m.balance.timestamp)
          } : undefined
        })));
      } catch (error) {
        console.error('Error cargando medidores:', error);
      }
    } else {
      // Agregar medidor de ejemplo
      const medidorEjemplo: Medidor = {
        id: '1',
        numero: '9090512',
        nombre: 'Medidor Principal',
        estado: 'inactivo'
      };
      setMedidores([medidorEjemplo]);
    }
  }, []);

  // Guardar medidores en localStorage cuando cambien
  useEffect(() => {
    if (medidores.length > 0) {
      localStorage.setItem('cepm-medidores', JSON.stringify(medidores));
    }
  }, [medidores]);

  // Configurar auto-consulta
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (autoConsulta && medidores.length > 0) {
      interval = setInterval(() => {
        consultarTodos();
      }, 5 * 60 * 1000); // 5 minutos
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [autoConsulta, medidores.length]);

  const agregarMedidor = useCallback((numero: string, nombre?: string) => {
    const nuevo: Medidor = {
      id: Date.now().toString(),
      numero,
      nombre,
      estado: 'inactivo'
    };
    setMedidores(prev => [...prev, nuevo]);
  }, []);

  const importarMultiples = useCallback((numeros: string[]) => {
    const nuevos: Medidor[] = numeros.map(numero => ({
      id: Date.now().toString() + Math.random(),
      numero,
      estado: 'inactivo'
    }));
    setMedidores(prev => [...prev, ...nuevos]);
  }, []);

  const eliminarMedidor = useCallback((id: string) => {
    setMedidores(prev => prev.filter(m => m.id !== id));
  }, []);

  const consultarBalance = useCallback(async (medidor: Medidor): Promise<void> => {
    try {
      const balance = await CEPMService.consultarBalance(medidor.numero);
      
      setMedidores(prev => prev.map(m => 
        m.id === medidor.id 
          ? { 
              ...m, 
              balance, 
              estado: 'activo',
              ultimaConsulta: new Date()
            }
          : m
      ));
    } catch (error) {
      console.error(`Error consultando medidor ${medidor.numero}:`, error);
      setMedidores(prev => prev.map(m => 
        m.id === medidor.id 
          ? { 
              ...m, 
              estado: 'error',
              ultimaConsulta: new Date()
            }
          : m
      ));
    }
  }, []);

  const consultarTodos = useCallback(async () => {
    if (consultando || medidores.length === 0) return;
    
    setConsultando(true);
    
    try {
      const promesas = medidores.map(medidor => consultarBalance(medidor));
      await Promise.allSettled(promesas);
      setUltimaConsulta(new Date());
    } finally {
      setConsultando(false);
    }
  }, [medidores, consultando, consultarBalance]);

  const consultarIndividual = useCallback(async (numero: string) => {
    const medidor = medidores.find(m => m.numero === numero);
    if (medidor && !consultando) {
      setConsultando(true);
      try {
        await consultarBalance(medidor);
      } finally {
        setConsultando(false);
      }
    }
  }, [medidores, consultando, consultarBalance]);

  const estadisticas: EstadisticasGeneral = {
    totalContadores: medidores.length,
    conBalance: medidores.filter(m => m.estado === 'activo').length,
    pendientes: medidores.filter(m => m.estado === 'inactivo').length,
    ultimaConsulta
  };

  return {
    medidores,
    consultando,
    autoConsulta,
    estadisticas,
    agregarMedidor,
    importarMultiples,
    eliminarMedidor,
    consultarTodos,
    consultarIndividual,
    toggleAutoConsulta: () => setAutoConsulta(prev => !prev)
  };
};