# 🐰 DataRabbit - Sistema Avanzado de Análisis Histórico de Cultivo Vertical

<div align="center">

![DataRabbit Logo](https://img.shields.io/badge/DataRabbit-🌱%20Cultivo%20Vertical-green?style=for-the-badge)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=flat&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat&logo=tailwindcss)](https://tailwindcss.com/)

</div>

Una aplicación React moderna y profesional para el **análisis retrospectivo inteligente** de datos de sensores en sistemas de cultivo vertical hidropónico. Diseñada específicamente para el análisis histórico detallado de **6 islas de cultivo** con métricas avanzadas de rendimiento, comparaciones temporales y alertas automáticas.

## 🎯 **¿Qué hace DataRabbit?**

DataRabbit transforma datos crudos de sensores de cultivo vertical en **insights accionables** mediante:

- 📈 **Análisis histórico semanal** con métricas de performance
- 🔍 **Comparaciones temporales** para identificar tendencias
- ⚠️ **Sistema de alertas** basado en targets específicos por isla
- 📊 **Visualizaciones interactivas** para toma de decisiones
- 🏝️ **Gestión inteligente** de 6 islas organizadas en 2 sectores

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

### 📊 **Dashboard Inteligente**
- **Análisis Histórico Semanal**: Análisis retrospectivo detallado por semana con métricas de rendimiento avanzadas
- **Visualizaciones Dinámicas**: Gráficos interactivos y tablas responsivas para análisis profundo
- **Comparador Temporal**: Herramienta avanzada para comparar parámetros entre diferentes períodos históricos
- **Alertas en Tiempo Real**: Sistema de notificaciones basado en desviaciones de targets

### 🎯 **Parámetros Monitoreados**
```
📊 SENSORES PRINCIPALES
├── 🌡️ Temperatura (día/noche por isla)
├── 💧 Humedad (día/noche por isla)  
├── 📈 VPD (Déficit de Presión de Vapor)
├── 🌬️ CO2 (islas específicas)
└── 💡 Estado de luces (día/noche)
```

### 🏝️ **Gestión Inteligente de Islas**

```mermaid
graph LR
    subgraph "🅰️ SECTOR A"
        I1[🌱 Isla 1<br/>Engorda]
        I2[🌱 Isla 2<br/>Engorda]
        I3[🌱 Isla 3<br/>Almácigo]
        I4[🌱 Isla 4<br/>Engorda]
    end
    
    subgraph "🅱️ SECTOR B"
        I5[🌱 Isla 5<br/>Producción]
        I6[🌱 Isla 6<br/>Producción]
    end
    
    I1 -->|Cosecha| I5
    I5 -->|Rotación| I2
    I2 -->|Ciclo| I1
```

**Características del Sistema:**
- **6 Islas especializadas** con targets específicos por etapa
- **Rotación automatizada**: Isla 1 → Isla 5 → Isla 2
- **Sectores diferenciados** con parámetros optimizados
- **Targets dinámicos** según fase de crecimiento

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


## 🎯 **Configuración de Targets por Isla**

### **🏝️ Matriz de Targets Optimizados**

```mermaid
graph TB
    subgraph "🌅 PARÁMETROS DIURNOS"
        A1[🌡️ 22-23.7°C<br/>💧 60-68%<br/>📈 0.85-1.2<br/>🌬️ 950-1100]
        A2[🌡️ 22-23.7°C<br/>💧 60-68%<br/>📈 0.85-1.2<br/>🌬️ 950-1100]
        A3[🌡️ 22.5-23.5°C<br/>💧 60-72%<br/>📈 0.85-1.2<br/>❌ N/A]
        A4[🌡️ 22.8-23.7°C<br/>💧 60-65%<br/>📈 0.85-1.2<br/>❌ N/A]
        A5[🌡️ 22.5-24.2°C<br/>💧 72-80%<br/>📈 0.75-1.4<br/>❌ N/A]
        A6[🌡️ 22.5-24.2°C<br/>💧 72-80%<br/>📈 0.75-1.4<br/>❌ N/A]
    end
    
    subgraph "🌙 PARÁMETROS NOCTURNOS"
        B1[🌡️ 18.7-20°C<br/>💧 65-74%<br/>📈 0.85-1.2]
        B2[🌡️ 18.7-20°C<br/>💧 65-74%<br/>📈 0.85-1.2]
        B3[🌡️ 18.7-20°C<br/>💧 65-74%<br/>📈 0.85-1.2]
        B4[🌡️ 18.7-20°C<br/>💧 65-74%<br/>📈 0.85-1.2]
        B5[🌡️ 18.7-20°C<br/>💧 74-82%<br/>📈 0.75-1.4]
        B6[🌡️ 18.7-20°C<br/>💧 74-82%<br/>📈 0.75-1.4]
    end
    
    I1[🌱 ISLA 1<br/>Engorda] --> A1
    I1 --> B1
    I2[🌱 ISLA 2<br/>Engorda] --> A2
    I2 --> B2
    I3[🌱 ISLA 3<br/>Almácigo] --> A3
    I3 --> B3
    I4[🌱 ISLA 4<br/>Engorda] --> A4
    I4 --> B4
    I5[🌱 ISLA 5<br/>Producción] --> A5
    I5 --> B5
    I6[🌱 ISLA 6<br/>Producción] --> A6
    I6 --> B6
    
    style I1 fill:#4CAF50
    style I2 fill:#4CAF50
    style I3 fill:#2196F3
    style I4 fill:#4CAF50
    style I5 fill:#FF9800
    style I6 fill:#FF9800
```

### **📊 Targets Detallados por Fase**

| **Isla** | **Fase** | **🌅 Día** | **🌙 Noche** | **🌬️ CO2** | **💡 Fotoperíodo** |
|:--------:|:--------:|:-----------:|:------------:|:-----------:|:------------------:|
| **1 & 2** | 🌱 Engorda | 22-23.7°C, 60-68% | 18.7-20°C, 65-74% | 950-1100 ppm | 18h luz / 6h oscuro |
| **3** | 🌾 Almácigo | 22.5-23.5°C, 60-72% | 18.7-20°C, 65-74% | ❌ N/A | 16h luz / 8h oscuro |
| **4** | 🌱 Engorda | 22.8-23.7°C, 60-65% | 18.7-20°C, 65-74% | ❌ N/A | 18h luz / 6h oscuro |
| **5 & 6** | 🍃 Producción | 22.5-24.2°C, 72-80% | 18.7-20°C, 74-82% | ❌ N/A | 12h luz / 12h oscuro |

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