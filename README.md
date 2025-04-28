# Rabbit Data - Sistema de Monitoreo de Cultivo Vertical

Sistema avanzado para monitorear y analizar datos de cultivo vertical hidropónico, diseñado específicamente para optimizar el rendimiento de cultivos en espacios controlados.

## 🎯 Objetivo

El objetivo principal de Rabbit Data es proporcionar una herramienta poderosa y fácil de usar para:
- Monitorear en tiempo real los parámetros ambientales de cultivo
- Configurar y mantener rangos óptimos para diferentes espacios
- Analizar tendencias y detectar anomalías
- Optimizar el rendimiento del cultivo basado en datos

## 🔄 Diagrama de Funcionamiento

### Arquitectura General
```mermaid
graph TD
    A[Home Assistant/Grafana] -->|Exporta CSV| B[Rabbit Data]
    B -->|Procesa| C[IndexedDB]
    C -->|Visualiza| D[Interfaz de Usuario]
    D -->|Raw Data| E[Tabla de Datos]
    D -->|Targets| F[Configuración]
    F -->|Guarda| C
```

### Flujo de Datos
```mermaid
sequenceDiagram
    participant HA as Home Assistant
    participant RD as Rabbit Data
    participant DB as IndexedDB
    participant UI as Interfaz

    HA->>RD: Exporta CSV
    RD->>DB: Procesa y Almacena
    DB->>UI: Carga Datos
    UI->>UI: Muestra Raw Data
    UI->>UI: Configura Targets
    UI->>DB: Guarda Configuración
    DB->>UI: Persiste Cambios
```

### Estructura de Datos
```mermaid
classDiagram
    class SystemData {
        +parcela2: SectionData
        +almacigo: SectionData
    }
    class SectionData {
        +day: OptimalRanges
        +night: OptimalRanges
    }
    class OptimalRanges {
        +temperature: Range
        +humidity: Range
        +co2: Range
        +ph: Range
        +ec: Range
        +vpd: Range
    }
    class Range {
        +min: number
        +max: number
    }
    SystemData --> SectionData
    SectionData --> OptimalRanges
    OptimalRanges --> Range
```

### Flujo de Trabajo de Usuario
```mermaid
stateDiagram-v2
    [*] --> CargaDatos
    CargaDatos --> Visualizacion
    Visualizacion --> Configuracion
    Configuracion --> Monitoreo
    Monitoreo --> Visualizacion
    Monitoreo --> Configuracion
    Configuracion --> [*]
```

## 🌱 Características Principales

### 1. Raw Data (Datos Crudos)
- Visualización de datos en formato de tabla
- Datos organizados por sección (Parcela 2 y Almácigo)
- Muestra todos los parámetros medidos:
  - Temperatura (Superior, Medio, Inferior)
  - Humedad (Superior, Medio, Inferior)
  - CO2
  - Estado de luces
- Ordenamiento por tiempo
- Formato de fecha y hora legible
- Valores nulos mostrados como "-"

### 2. Targets (Configuración de Rangos Óptimos)
- Configuración separada para Parcela 2 y Almácigo
- Parámetros configurables:
  - Temperatura (°C)
  - Humedad (%)
  - CO2 (ppm)
  - pH
  - EC (mS/cm)
  - VPD (kPa)
- Configuración diferenciada para día y noche
- Valores predeterminados según mejores prácticas
- Persistencia de configuración en el navegador

## 🛠 Tecnologías

- **Frontend**: React con TypeScript
- **Almacenamiento**: IndexedDB para datos locales
- **Visualización**: Plotly.js para gráficos
- **Estilos**: CSS moderno con diseño responsivo

## 📊 Parámetros Monitoreados

### Parcela 2 (Engorda)
- **Día (Luces=1)**:
  - Temperatura: 22.0-23.7°C
  - Humedad: 60-68%
  - CO2: 950-1050 ppm
  - pH: 6.0-6.9
  - EC: 1.42-1.55 mS/cm
  - VPD: 0.85-1.2 kPa

- **Noche (Luces=0)**:
  - Temperatura: 18.7-20.0°C
  - Humedad: 65-74%
  - CO2: No aplica
  - pH: 6.0-6.9
  - EC: 1.42-1.5 mS/cm
  - VPD: 0.85-1.2 kPa

### Almácigo
- **Día (Luces=1)**:
  - Temperatura: 22.5-23.5°C
  - Humedad: 60-72%
  - CO2: 750-850 ppm
  - pH: 6.0-6.9
  - EC: 1.42-1.5 mS/cm
  - VPD: 0.85-1.2 kPa

- **Noche (Luces=0)**:
  - Temperatura: 18.7-20.0°C
  - Humedad: 65-74%
  - CO2: No aplica
  - pH: 6.0-6.9
  - EC: 1.42-1.5 mS/cm
  - VPD: 0.85-1.2 kPa

## 🚀 Instalación

1. Clonar el repositorio:
```bash
git clone https://github.com/jnrivra/RabbitData.git
```

2. Instalar dependencias:
```bash
cd rabbit-data
npm install
```

3. Iniciar la aplicación:
```bash
npm start
```

## 📝 Uso

1. **Carga de Datos**:
   - Subir archivo CSV con datos del sistema
   - Los datos se procesan y almacenan localmente
   - Visualización inmediata en formato de tabla

2. **Configuración de Targets**:
   - Seleccionar espacio (Parcela 2 o Almácigo)
   - Configurar rangos óptimos para día y noche
   - Guardar configuración
   - Cargar valores predeterminados si es necesario

3. **Monitoreo**:
   - Visualizar datos en tiempo real
   - Detectar desviaciones de rangos óptimos
   - Analizar tendencias

## 📁 Estructura del Proyecto

```
src/
├── components/          # Componentes de React
│   ├── DataTable.tsx   # Visualización de datos
│   ├── FileUpload.tsx  # Carga de archivos
│   ├── MainNavigation.tsx # Navegación principal
│   ├── Tabs.tsx        # Componente de pestañas
│   └── TargetsConfig.tsx # Configuración de targets
├── services/           # Servicios
│   ├── dataProcessor.ts # Procesamiento de datos
│   └── db.ts          # Manejo de IndexedDB
├── types/             # Definiciones de tipos
│   └── data.ts        # Interfaces TypeScript
└── App.css           # Estilos globales
```

## 🔄 Flujo de Trabajo

1. **Carga de Datos**:
   - Exportar datos desde Grafana/Home Assistant
   - Subir archivo CSV a la aplicación
   - Procesamiento automático de datos

2. **Configuración**:
   - Establecer rangos óptimos por espacio
   - Guardar configuración
   - Los valores se mantienen entre sesiones

3. **Monitoreo**:
   - Visualizar datos en tiempo real
   - Detectar desviaciones
   - Tomar acciones correctivas

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue para discutir los cambios propuestos.

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.
