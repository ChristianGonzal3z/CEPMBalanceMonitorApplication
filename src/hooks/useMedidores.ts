import { useState, useEffect, useCallback } from 'react';
import { Medidor, BalanceData, EstadisticasGeneral, ErrorInfo } from '../types';
import { CEPMService } from '../services/cepmService';

export const useMedidores = () => {
  const [medidores, setMedidores] = useState<Medidor[]>([]);
  const [consultando, setConsultando] = useState(false);
  const [autoConsulta, setAutoConsulta] = useState(true); // Activado por defecto para medidores automáticos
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
      // Agregar medidores predefinidos automáticos
      const medidoresPredefinidos = [
        '9065689', '9065690', '9065692', '9065699', '9065695', '9065707', '9065709', '9097755',
        '9085177', '9075414', '9075465', '9075466', '9075470', '9087890', '9075486', '9075490',
        '9075505', '9040748', '9041895', '9040783', '9046253', '9057568', '9057561', '9062227',
        '9073083', '9073082', '9073109', '9073095', '9073097', '9073093', '9085575', '9087577',
        '9088052', '9087243', '9088069', '9086149', '9087580', '9087244', '9086256', '9086304',
        '9087382', '9086427', '9087762', '9086371', '9086372', '9086446', '9086373', '9087776',
        '9088071', '9086695', '9090512', '9086399', '9086450', '9092674', '9086414', '9090300',
        '9087251', '9086818', '9087884', '9089285', '9086418', '9087262', '9086420', '9087259',
        '9086421', '9086450', '9052560', '9052526', '9052977', '9054233', '9054799', '9063659',
        '9069224', '9007066', '9071711', '9090581', '9084236', '9084256'
      ];

      const medidoresIniciales: Medidor[] = medidoresPredefinidos.map((numero, index) => ({
        id: (index + 1).toString(),
        numero,
        nombre: `Medidor ${numero.slice(-3)}`, // Usar los últimos 3 dígitos como identificador
        estado: 'inactivo' as const
      }));
      
      setMedidores(medidoresIniciales);
    }
  }, []);

  // Guardar medidores en localStorage cuando cambien
  useEffect(() => {
    if (medidores.length > 0) {
      localStorage.setItem('cepm-medidores', JSON.stringify(medidores));
    }
  }, [medidores]);

  // Consulta inicial automática para medidores predefinidos
  useEffect(() => {
    if (medidores.length > 0) {
      // Verificar si son medidores recién cargados (todos inactivos)
      const todosPendientes = medidores.every(m => m.estado === 'inactivo');
      if (todosPendientes) {
        // Hacer consulta inicial después de un breve delay
        const timer = setTimeout(() => {
          if (medidores.length > 0) {
            console.log(`Iniciando consulta automática para ${medidores.length} medidores`);
            setConsultando(true);
            const promesas = medidores.map(medidor => consultarBalance(medidor));
            Promise.allSettled(promesas).then(() => {
              setUltimaConsulta(new Date());
              setConsultando(false);
              console.log('Consulta automática inicial completada');
            });
          }
        }, 2000); // 2 segundos para permitir que la UI se cargue completamente

        return () => clearTimeout(timer);
      }
    }
  }, [medidores.length]); // Solo dependiente de la longitud para evitar loops

  // Configurar auto-consulta cada hora
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (autoConsulta && medidores.length > 0) {
      interval = setInterval(() => {
        setConsultando(true);
        const promesas = medidores.map(medidor => consultarBalance(medidor));
        Promise.allSettled(promesas).then(() => {
          setUltimaConsulta(new Date());
          setConsultando(false);
        });
      }, 60 * 60 * 1000); // 1 hora (60 minutos * 60 segundos * 1000 ms)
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
    // Set loading state
    setMedidores(prev => prev.map(m => 
      m.id === medidor.id 
        ? { 
            ...m, 
            estado: 'consultando',
            error: undefined
          }
        : m
    ));

    try {
      const balance = await CEPMService.consultarBalance(medidor.numero);
      
      setMedidores(prev => prev.map(m => 
        m.id === medidor.id 
          ? { 
              ...m, 
              balance, 
              estado: 'activo',
              ultimaConsulta: new Date(),
              error: undefined,
              intentos: 0
            }
          : m
      ));
    } catch (error) {
      console.error(`Error consultando medidor ${medidor.numero}:`, error);
      
      // Determinar si usar fallback o marcar como error
      const errorInfo = error as ErrorInfo;
      const shouldUseFallback = errorInfo.type === 'cors' || errorInfo.type === 'network' || errorInfo.type === 'timeout';
      
      if (shouldUseFallback) {
        // Solo usar datos demo si es error de CORS/red/timeout
        console.log(`Usando datos demo para medidor ${medidor.numero} debido a: ${errorInfo.type}`);
        const fallbackBalance = CEPMService.generateMockDataForDemo(medidor.numero);
        
        setMedidores(prev => prev.map(m => 
          m.id === medidor.id 
            ? { 
                ...m, 
                balance: fallbackBalance,
                estado: 'activo',
                ultimaConsulta: new Date(),
                error: errorInfo,
                intentos: (m.intentos || 0) + 1
              }
            : m
        ));
      } else {
        // Marcar como error real si es problema de parsing o datos
        const isInvalidMeter = errorInfo.message.includes('no válido') || errorInfo.message.includes('sin datos');
        
        setMedidores(prev => prev.map(m => 
          m.id === medidor.id 
            ? { 
                ...m, 
                estado: 'error',
                ultimaConsulta: new Date(),
                error: errorInfo,
                intentos: (m.intentos || 0) + 1
              }
            : m
        ));
        
        // Si el medidor no es válido después de 3 intentos, evitar consultarlo en el futuro
        if (isInvalidMeter && (medidor.intentos || 0) >= 2) {
          console.warn(`Medidor ${medidor.numero} marcado como no válido después de múltiples intentos`);
        }
      }
    }
  }, []);

  const consultarTodos = useCallback(async () => {
    if (consultando || medidores.length === 0) return;
    
    setConsultando(true);
    
    try {
      // Consultar todos los medidores simultáneamente para aprovechar la potencia de la API
      const promesas = medidores.map(medidor => consultarBalance(medidor));
      await Promise.allSettled(promesas);
      setUltimaConsulta(new Date());
    } finally {
      setConsultando(false);
    }
  }, [medidores, consultando]);

  const consultarIndividual = useCallback(async (numero: string) => {
    const medidor = medidores.find(m => m.numero === numero);
    if (medidor && medidor.estado !== 'consultando') {
      await consultarBalance(medidor);
    }
  }, [medidores, consultarBalance]);

  const estadisticas: EstadisticasGeneral = {
    totalContadores: medidores.length,
    conBalance: medidores.filter(m => m.estado === 'activo').length,
    pendientes: medidores.filter(m => m.estado === 'inactivo').length,
    consultando: medidores.filter(m => m.estado === 'consultando').length,
    conError: medidores.filter(m => m.estado === 'error').length,
    ultimaConsulta
  };

  return {
    medidores,
    consultando,
    estadisticas,
    agregarMedidor,
    importarMultiples,
    eliminarMedidor,
    consultarTodos,
    consultarIndividual
  };
};