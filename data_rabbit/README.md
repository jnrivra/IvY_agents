# 🐰 DataRabbit - Sistema Avanzado de Análisis Agropónico

<div align="center">

![DataRabbit Logo](https://img.shields.io/badge/DataRabbit-🥬%20Análisis%20Avanzado-green?style=for-the-badge)
[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=flat&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-4.8.3-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.3.3-06B6D4?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![Recharts](https://img.shields.io/badge/Recharts-2.8.0-FF6B6B?style=flat&logo=chart.js)](https://recharts.org/)

</div>

**DataRabbit** es una plataforma de análisis de datos agrícolas de próxima generación, diseñada específicamente para sistemas de **cultivo vertical hidropónico/aeropónico profesional**. Combina análisis estadístico universitario, visualizaciones interactivas avanzadas y capacidades predictivas de machine learning para optimizar la producción agrícola en **Parcela 2** con **6 islas de engorda especializadas** (3 lechuga + 3 albahaca).

## 🎯 **¿Qué hace DataRabbit?**

DataRabbit es una **suite completa de análisis agrícola** que transforma datos crudos de sensores en **insights científicos accionables** mediante:

### 🔬 **Análisis Científico Avanzado**
- 📊 **Estadísticas Universitarias**: Media, mediana, desviación estándar, asimetría, curtosis, análisis de quartiles
- 🔍 **Análisis de Correlación**: Matrices de correlación Pearson y Spearman con pruebas de significancia
- 📈 **Series Temporales**: Detección de tendencias, estacionalidad, autocorrelación y pruebas de estacionariedad
- 🚨 **Detección de Anomalías**: Algoritmos Z-score y identificación automática de outliers
- 🔮 **Predicción ML**: Forecasting de 24 horas con intervalos de confianza
- 📍 **Change Point Detection**: Detección automática de cambios significativos en patrones

### 📈 **Análisis de Rendimiento**
- 🗓️ **Análisis Histórico Semanal**: Métricas completas de performance por cultivo y período
- ⚖️ **Comparaciones Estadísticas**: Comparación temporal con tests de significancia estadística
- 🎯 **Sistema de Alertas Inteligente**: Alertas multi-nivel basadas en targets específicos por cultivo
- 📊 **Visualizaciones Científicas**: Gráficos interactivos profesionales con Recharts
- 🥬 **Gestión Dual de Cultivos**: Control independiente para 3 islas lechuga + 3 islas albahaca

### 🎮 **Análisis Gamificado (YOLO Analysis)**
- 🏆 **Sistema de Logros**: Gamificación del rendimiento agrícola
- 🎯 **Análisis de Incidentes**: Clasificación automática de severidad (leve, moderado, severo, crítico)
- 🔍 **Reconocimiento de Patrones**: Detección temporal y predicción de incidentes
- 📊 **Competencia entre Islas**: Rankings y comparativas de rendimiento
- 🧪 **Laboratorio Experimental**: Herramientas avanzadas de experimentación

## 🏗️ **Arquitectura del Sistema**

```mermaid
graph TB
    A[📄 Archivo CSV] --> B[🔄 DataProcessor]
    B --> C[📊 Análisis Semanal]
    B --> D[🔍 Comparador]
    B --> E[⚠️ Sistema Alertas]
    
    C --> F[📈 Gráficos Recharts]
    D --> G[📋 Tablas Comparativas]
    E --> H[🚨 Panel Alertas]
    
    F --> I[💻 Dashboard Principal]
    G --> I
    H --> I
    
    J[🎯 Targets Config] --> E
    K[🏝️ Gestión Islas] --> B
```

## 🌱 **Características Principales**

### 📊 **Dashboard Inteligente Multivista**
- **Análisis Histórico Semanal**: Análisis retrospectivo científico con 15+ métricas estadísticas por parámetro
- **Visualizaciones Dinámicas**: Sistema modular con 8 componentes de visualización especializados
- **Comparador Temporal V2**: Herramienta avanzada con validación estadística y tests de significancia
- **Evolución Temporal**: Análisis de tendencias a largo plazo con métricas de eficiencia global
- **Debug & Verificación**: Sistema completo de debugging para validación de datos y cálculos
- **Análisis Estadístico**: Suite completa de data science con 20+ análisis estadísticos

### 🎛️ **Sistema de Control Avanzado**
- **Sidebar Inteligente**: Panel de control colapsible con 5 pestañas especializadas
- **Configuración en Tiempo Real**: Edición click-to-edit para todos los targets y configuraciones
- **Gestión de Cultivos**: Mapeo dinámico isla-cultivo con actualización automática de targets
- **Programación Temporal**: Control personalizado de ciclos día/noche con validación cruzada
- **Validación de Estado**: Verificación automática de datos y alertas de calidad

### 🎯 **Parámetros Monitoreados**
```
📊 SENSORES PRINCIPALES
├── 🌡️ Temperatura (día/noche por isla)
├── 💧 Humedad (día/noche por isla)  
├── 📈 VPD (Déficit de Presión de Vapor)
├── 🌬️ CO2 (islas específicas)
└── 💡 Estado de luces (día/noche)
```

### 🏝️ **Gestión por Cultivo - Parcela 2**

```mermaid
graph LR
    subgraph "🥬 LECHUGA"
        I1[🌱 Isla 1<br/>Engorda Lechuga]
        I2[🌱 Isla 2<br/>Engorda Lechuga]
        I3[🌱 Isla 3<br/>Engorda Lechuga]
    end
    
    subgraph "🌿 ALBAHACA"
        I4[🌱 Isla 4<br/>Engorda Albahaca]
        I5[🌱 Isla 5<br/>Engorda Albahaca]
        I6[🌱 Isla 6<br/>Engorda Albahaca]
    end
    
    I1 -->|Rotación| I2
    I2 -->|Rotación| I3
    I3 -->|Ciclo| I1
    
    I4 -->|Rotación| I5
    I5 -->|Rotación| I6
    I6 -->|Ciclo| I4
```

**Características del Sistema:**
- **6 Islas de engorda** especializadas por cultivo
- **Targets específicos** por tipo de cultivo (lechuga vs albahaca)
- **Rotación independiente** por grupo de cultivo
- **Parámetros optimizados** según requerimientos de cada planta

## 🛠️ **Stack Tecnológico**

<div align="center">

| **Frontend** | **Análisis** | **UI/UX** | **Utilidades** |
|:------------:|:------------:|:---------:|:--------------:|
| ![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react) | ![Recharts](https://img.shields.io/badge/Recharts-2.x-FF6B6B?logo=chart.js) | ![Tailwind](https://img.shields.io/badge/Tailwind-3.x-06B6D4?logo=tailwindcss) | ![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript) |
| Componentes modernos | Gráficos interactivos | Diseño responsivo | Tipado estático |
| ![date-fns](https://img.shields.io/badge/date--fns-2.x-770C56) | ![Papa Parse](https://img.shields.io/badge/Papa%20Parse-5.x-4CAF50) | ![Lucide](https://img.shields.io/badge/Lucide-React-F56565) | ![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js) |
| Manejo de fechas | Procesamiento CSV | Iconografía | Runtime JavaScript |

</div>

### **🔧 Arquitectura Frontend**

```mermaid
graph TD
    A[🎨 React App] --> B[📱 Components]
    A --> C[🧮 Utils]
    A --> D[📝 Types]
    
    B --> E[📊 Charts]
    B --> F[📋 Tables] 
    B --> G[⚙️ Config]
    B --> H[📤 Upload]
    
    C --> I[🔄 DataProcessor]
    C --> J[📏 Constants]
    
    D --> K[📊 Data Types]
    D --> L[🏝️ Island Types]
    
    style A fill:#61DAFB,stroke:#333,stroke-width:3px
    style I fill:#4CAF50,stroke:#333,stroke-width:2px
```

## 🚀 **Instalación y Configuración**

### **📦 Instalación Rápida**
```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/data_rabbit.git
cd data_rabbit

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm start
```

### **🔄 Flujo de Trabajo**

```mermaid
sequenceDiagram
    participant U as 👤 Usuario
    participant App as 🖥️ DataRabbit
    participant P as 🔄 Processor
    participant D as 📊 Dashboard
    
    U->>App: 📤 Sube CSV
    App->>P: 🔍 Procesa datos
    P->>P: 📅 Calcula semanas
    P->>P: 🎯 Aplica targets
    P->>D: 📈 Genera métricas
    D->>U: 📊 Muestra resultados
    U->>D: 🔍 Compara semanas
    D->>U: 📋 Análisis comparativo
```

### **📄 Formato de CSV Requerido**

El sistema espera un archivo CSV con la siguiente estructura:

```csv
Time,I1 Temperatura Promedio,I2 Temperatura Promedio,...,I1 Estado Luz,I2 Estado Luz,...
07-04-25 0:00,19.4,19.9,18.2,20.1,21.3,19.8,1,1,0,1,0,1
07-04-25 1:00,19.2,20.1,18.0,20.3,21.1,19.6,1,1,0,1,0,1
```

**📋 Columnas requeridas por isla:**
- `Time`: Timestamp en formato MM-DD-YY H:MM
- `I[X] Temperatura Promedio`: Temperatura promedio de la isla X
- `I[X] Humedad Promedio`: Humedad promedio de la isla X  
- `I[X] Estado Luz`: Estado de luces (0=apagado, 1=encendido)
- `I[X] VPD`: Déficit de Presión de Vapor
- `I[X] CO2`: Concentración de CO2 (solo islas específicas)

## 📋 **Funcionalidades Avanzadas**

### **📊 Análisis Histórico Semanal**

```mermaid
graph LR
    A[📄 Datos CSV] --> B[📅 Análisis Semanal]
    B --> C[📈 Métricas]
    B --> D[📊 Visualización]
    B --> E[⚠️ Alertas]
    
    C --> F[📍 Promedio]
    C --> G[⬇️ Mínimo]
    C --> H[⬆️ Máximo]
    C --> I[⏰ Horas fuera rango]
    C --> J[📊 % tiempo fuera]
    
    D --> K[📊 Gráficos barras]
    D --> L[📋 Tablas detalle]
    D --> M[🎨 Código colores]
    
    E --> N[🔴 Críticas]
    E --> O[🟡 Advertencias]
    E --> P[🟢 Normales]
```

**🔍 Características del Análisis:**
- **Métricas Calculadas**: Promedio, min, max, desviación estándar
- **Alertas Inteligentes**: Sistema de colores según desviación de targets
- **Granularidad Temporal**: Análisis por hora, día y semana
- **Comparativas**: Rendimiento vs targets por isla y parámetro

### **🔍 Comparador de Semanas**

```mermaid
graph TD
    A[📅 Semana A] --> C[🔄 Comparador]
    B[📅 Semana B] --> C
    C --> D[📊 Diferencias Absolutas]
    C --> E[📈 Diferencias %]
    C --> F[🧠 Interpretación IA]
    
    D --> G[🌡️ Δ Temperatura]
    D --> H[💧 Δ Humedad]
    D --> I[📈 Δ VPD]
    
    E --> J[📊 % Mejora/Empeora]
    F --> K[💡 Insights]
    F --> L[📋 Recomendaciones]
```

**🎯 Capacidades del Comparador:**
- **Selección Flexible**: Cualquier combinación de semanas
- **Análisis Multidimensional**: Todos los parámetros simultáneamente  
- **Interpretación Automática**: Detección de patrones y tendencias
- **Scoring de Performance**: Calificación automática de rendimiento


## 🎯 **Configuración de Targets - Parcela 2**

### **🏝️ Matriz de Targets por Cultivo**

```mermaid
graph TB
    subgraph "🥬 LECHUGA - PARÁMETROS DIURNOS"
        A1[🌡️ 22.0-23.7°C<br/>💧 60-68%<br/>📈 0.85-1.2 kPa]
        A2[🌡️ 22.0-23.7°C<br/>💧 60-68%<br/>📈 0.85-1.2 kPa]
        A3[🌡️ 22.0-23.7°C<br/>💧 60-68%<br/>📈 0.85-1.2 kPa]
    end
    
    subgraph "🌿 ALBAHACA - PARÁMETROS DIURNOS"
        A4[🌡️ 26.0-28.0°C<br/>💧 60-80%<br/>📈 0.7-1.2 kPa]
        A5[🌡️ 26.0-28.0°C<br/>💧 60-80%<br/>📈 0.7-1.2 kPa]
        A6[🌡️ 26.0-28.0°C<br/>💧 60-80%<br/>📈 0.7-1.2 kPa]
    end
    
    subgraph "🥬 LECHUGA - PARÁMETROS NOCTURNOS"
        B1[🌡️ 18.7-20.0°C<br/>💧 65-74%<br/>📈 0.85-1.2 kPa]
        B2[🌡️ 18.7-20.0°C<br/>💧 65-74%<br/>📈 0.85-1.2 kPa]
        B3[🌡️ 18.7-20.0°C<br/>💧 65-74%<br/>📈 0.85-1.2 kPa]
    end
    
    subgraph "🌿 ALBAHACA - PARÁMETROS NOCTURNOS"
        B4[🌡️ 20.5-22.5°C<br/>💧 70-80%<br/>📈 0.65-1.0 kPa]
        B5[🌡️ 20.5-22.5°C<br/>💧 70-80%<br/>📈 0.65-1.0 kPa]
        B6[🌡️ 20.5-22.5°C<br/>💧 70-80%<br/>📈 0.65-1.0 kPa]
    end
    
    I1[🥬 ISLA 1<br/>Lechuga] --> A1
    I1 --> B1
    I2[🥬 ISLA 2<br/>Lechuga] --> A2
    I2 --> B2
    I3[🥬 ISLA 3<br/>Lechuga] --> A3
    I3 --> B3
    I4[🌿 ISLA 4<br/>Albahaca] --> A4
    I4 --> B4
    I5[🌿 ISLA 5<br/>Albahaca] --> A5
    I5 --> B5
    I6[🌿 ISLA 6<br/>Albahaca] --> A6
    I6 --> B6
    
    style I1 fill:#4CAF50
    style I2 fill:#4CAF50
    style I3 fill:#4CAF50
    style I4 fill:#8BC34A
    style I5 fill:#8BC34A
    style I6 fill:#8BC34A
```

### **📊 Targets Detallados por Cultivo**

| **Cultivo** | **Islas** | **🌅 Día (Luces=1)** | **🌙 Noche (Luces=0)** | **VPD Específico** |
|:-----------:|:---------:|:---------------------:|:----------------------:|:------------------:|
| **🥬 Lechuga** | **1, 2, 3** | 22.0-23.7°C, 60-68% | 18.7-20.0°C, 65-74% | 0.85-1.2 kPa |
| **🌿 Albahaca** | **4, 5, 6** | 26.0-28.0°C, 60-80% | 20.5-22.5°C, 70-80% | Día: 0.7-1.2 / Noche: 0.65-1.0 kPa |

### **🎯 Sistema de Alertas por Criticidad**

```
🔴 CRÍTICO (>20% fuera de rango)
├── Temperatura: ±2°C del target
├── Humedad: ±10% del target  
├── VPD: ±0.3 del target
└── CO2: ±150 ppm del target

🟡 ADVERTENCIA (10-20% fuera de rango)
├── Temperatura: ±1°C del target
├── Humedad: ±5% del target
├── VPD: ±0.15 del target  
└── CO2: ±75 ppm del target

🟢 NORMAL (<10% fuera de rango)
└── Todos los parámetros dentro de targets
```

## 📅 **Sistema Inteligente de Semanas**

### **🗓️ Cálculo Automático de Semanas**

```mermaid
gantt
    title Sistema de Semanas DataRabbit
    dateFormat  YYYY-MM-DD
    section 2024
    Semana 1-13    :2024-01-01, 2024-03-31
    Semana 14-26   :2024-04-01, 2024-06-30
    Semana 27-39   :2024-07-01, 2024-09-30
    Semana 40-53   :2024-10-01, 2024-12-31
    section 2025
    Semana 1-13    :2025-01-01, 2025-03-31
    Semana 14-26   :2025-04-01, 2025-06-30
```

**📊 Estándares Temporales:**
- **2024**: Semana 1 = 01-07 enero → Semana 53 = 30-31 diciembre
- **2025**: Semana 1 = 01-05 enero (miércoles a domingo)
- **Auto-detección**: Basado en timestamps del CSV cargado
- **Flexibilidad**: Soporte para cualquier año y formato de fecha

## 🔧 **Personalización y Configuración**

### **⚙️ Puntos de Configuración**

| **Componente** | **Archivo** | **Propósito** |
|:-------------:|:-----------:|:-------------:|
| 🎯 **Targets** | `src/utils/constants.ts` | Rangos por isla y fase |
| 📊 **Tipos** | `src/types/data.ts` | Estructura de datos |
| 🎨 **Estilos** | `tailwind.config.js` | Colores y temas |
| 🔄 **Procesador** | `src/utils/dataProcessor.ts` | Lógica de análisis |

### **🎨 Sistema de Diseño**

```mermaid
graph LR
    A[🎨 Design System] --> B[📱 Mobile First]
    A --> C[💻 Desktop]
    A --> D[📲 Tablet]
    
    B --> E[🔧 Componentes Flex]
    C --> F[📊 Grids Adaptativos]
    D --> G[🖼️ Layouts Híbridos]
    
    H[🎯 Tailwind CSS] --> A
    I[🎭 Lucide Icons] --> A
    J[🌈 Colores Semánticos] --> A
```

**📱 Características Responsivas:**
- **Mobile-first**: Diseño optimizado para móviles primero
- **Breakpoints**: sm:640px, md:768px, lg:1024px, xl:1280px
- **Componentes Flex**: Adaptación automática al contenido
- **Grid Inteligente**: Reorganización dinámica según pantalla

## 🚀 **Comandos de Desarrollo**

```bash
# Desarrollo
npm start              # Servidor desarrollo (localhost:3000)
npm run build          # Build producción optimizado
npm run test           # Suite de pruebas
npm run eject          # Exponer configuración (irreversible)

# Linting y formato
npm run lint           # ESLint para calidad código
npm run format         # Prettier para formato
npm run typecheck      # Verificación TypeScript
```

## 🔐 **Seguridad y Privacidad**

- **🏠 100% Local**: Todos los datos se procesan localmente
- **🚫 Sin Telemetría**: No se envían datos a servidores externos  
- **🔒 Privacidad**: CSV permanece en tu dispositivo
- **⚡ Rendimiento**: Procesamiento en tiempo real sin latencia

## 📞 **Soporte y Contribución**

### **🐛 Reportar Issues**
```bash
# Crear issue en GitHub
https://github.com/tu-usuario/data_rabbit/issues
```

### **🤝 Contribuir**
```bash
# Fork del proyecto
git clone https://github.com/tu-usuario/data_rabbit.git
git checkout -b feature/nueva-funcionalidad
git commit -m "feat: nueva funcionalidad increíble"
git push origin feature/nueva-funcionalidad
# Crear Pull Request
```

---

<div align="center">

**🌱 Desarrollado para la optimización profesional de cultivos verticales hidropónicos**

[![Licencia](https://img.shields.io/badge/Licencia-MIT-green.svg)](LICENSE)
[![Versión](https://img.shields.io/badge/Versión-2.0.0-blue.svg)](package.json)
[![Estado](https://img.shields.io/badge/Estado-Activo-success.svg)]()

**⭐ Si DataRabbit te ayuda a optimizar tus cultivos, ¡dale una estrella en GitHub!**

</div>