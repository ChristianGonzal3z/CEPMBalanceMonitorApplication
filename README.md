# CEPM Balance Monitor

Una aplicación web moderna para consultar y monitorear balances de medidores eléctricos desde el sistema CEPM (Corporación Eléctrica de Puerto Plata y Moca).

## Características

- **Dashboard de estadísticas**: Visualización en tiempo real del estado de todos los medidores
- **Gestión de medidores**: Agregar medidores individuales o importar múltiples desde una lista
- **Consultas automáticas**: Sistema de consulta automática cada 5 minutos con toggle manual
- **Monitoreo en tiempo real**: Estados actualizados con timestamps de última consulta
- **Búsqueda y filtrado**: Encuentra medidores específicos rápidamente
- **Persistencia de datos**: Los medidores se guardan localmente en el navegador
- **Diseño responsive**: Optimizado para desktop y dispositivos móviles

## Tecnologías Utilizadas

- **React 18** con TypeScript
- **Vite** como bundler y servidor de desarrollo
- **Tailwind CSS** para estilos
- **Lucide React** para iconografía
- **Custom Hooks** para manejo de estado
- **LocalStorage** para persistencia de datos

## Instalación

1. Clona el repositorio:
```bash
git clone <repository-url>
cd cepm-balance-monitor
```

2. Instala las dependencias:
```bash
npm install
```

3. Inicia el servidor de desarrollo:
```bash
npm run dev
```

4. Abre tu navegador en `http://localhost:5173`

## Uso

### Agregar Medidores

1. **Medidor Individual**: Usa el formulario "Agregar Contador" para añadir un medidor con su número y nombre opcional
2. **Múltiples Medidores**: Usa el formulario "Importar Múltiples" para agregar varios medidores, uno por línea

### Consultar Balances

1. **Consulta Manual**: Haz clic en "Consultar Todos" para obtener el balance de todos los medidores
2. **Consulta Automática**: Activa el toggle "Consulta automática cada 5 min" para consultas periódicas
3. **Consulta Individual**: Usa el botón de refresh en cada fila de la tabla

### Monitoreo

- **Estados**: Los medidores muestran estados de "Consultado", "Pendiente" o "Error"
- **Estadísticas**: El dashboard muestra totales, consultados, pendientes y última consulta
- **Búsqueda**: Usa la barra de búsqueda para filtrar medidores por número o nombre

## Estructura del Proyecto

```
src/
├── components/          # Componentes React reutilizables
│   ├── StatsCards.tsx   # Tarjetas de estadísticas
│   ├── MedidorForm.tsx  # Formularios para agregar medidores
│   ├── ConsultaControles.tsx # Controles de consulta
│   └── BalanceTable.tsx # Tabla de resultados
├── hooks/               # Custom hooks
│   └── useMedidores.ts  # Hook principal para gestión de medidores
├── services/            # Servicios externos
│   └── cepmService.ts   # Servicio para consultas CEPM
├── types.ts            # Definiciones de tipos TypeScript
└── App.tsx             # Componente principal
```

## API y Datos

La aplicación consulta el endpoint oficial de CEPM:
```
https://oficina.cepm.com.do/balance?Medidor={numero}&btnConsultar=Consultar
```

### Datos Extraídos

- **Medidor**: Número del medidor asignado
- **Fecha del Balance**: Timestamp de la última actualización
- **Balance**: kWh disponibles en el medidor
- **Lectura**: Consumo total acumulado
- **Suspensión**: Límite de consumo antes del corte
- **Fecha de Corte**: Estimación basada en consumo promedio

## Configuración de Proxy

El proyecto incluye configuración de proxy en Vite para evitar problemas de CORS:

```typescript
server: {
  proxy: {
    '/api': {
      target: 'https://oficina.cepm.com.do',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
      secure: true
    }
  }
}
```

## Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la build de producción
- `npm run lint` - Ejecuta el linter de código

## Consideraciones de Producción

1. **Proxy Server**: En producción, implementa un servidor proxy o edge function para manejar las consultas CEPM
2. **Rate Limiting**: Considera implementar límites de consulta para evitar sobrecarga del servidor CEPM
3. **Error Handling**: La aplicación incluye manejo de errores y datos de fallback
4. **Seguridad**: No se almacenan credenciales; solo números de medidor

## Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-caracteristica`)
3. Commit tus cambios (`git commit -am 'Agrega nueva característica'`)
4. Push a la rama (`git push origin feature/nueva-caracteristica`)
5. Abre un Pull Request

## Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## Soporte

Para reportar bugs o solicitar características, abre un issue en el repositorio del proyecto.