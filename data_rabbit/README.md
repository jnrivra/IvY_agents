# DataRabbit - Sistema Avanzado de Análisis de Cultivo Vertical

Una aplicación React moderna para el análisis de datos de sensores en sistemas de cultivo vertical hidropónico. Diseñada específicamente para el análisis histórico de cultivos de lechuga y albahaca con métricas de rendimiento, comparaciones temporales y análisis estadístico avanzado.

## 🌱 Características Principales

### 📊 Dashboard Completo
- **Análisis Semanal Detallado**: Análisis retrospectivo por semana con métricas de rendimiento
- **Evolución Temporal**: Gráficos de evolución de parámetros fuera de rango con líneas de promedio
- **Comparación de Semanas**: Herramienta para comparar parámetros entre diferentes períodos
- **Análisis de Luces**: Seguimiento del porcentaje de uso de luces por isla

### 🎯 Parámetros Monitoreados
- **Temperatura** por isla (día/noche) con análisis de tendencias
- **Humedad** por isla (día/noche) con detección de sesgos
- **VPD** (Déficit de Presión de Vapor) por isla
- **CO2** para toda la parcela (950-1100 ppm)
- **Estado de luces** con cálculo de horas de uso por semana

### 🏝️ Gestión de Islas y Cultivos
- **6 Islas de cultivo** organizadas en 2 sectores:
  - **Sector A**: Islas 1, 2, 3, 4
  - **Sector B**: Islas 5, 6
- **Configuración de cultivos**: 🥬 Lechuga / 🌿 Albahaca por isla
- **Targets dinámicos** según tipo de cultivo
- **Ciclo de cosecha rotativo**: Isla 1 → Isla 5 → Isla 2

### 📈 Análisis Estadístico Avanzado
- **Cálculo de tendencias** con regresión lineal
- **Sesgo hacia targets** con íconos intuitivos:
  - 🔥 Muy caliente / ❄️ Muy frío (Temperatura)
  - 💧 Muy húmedo / ☀️ Muy seco (Humedad)
  - 📈 Muy alto / 📉 Muy bajo (VPD/CO2)
  - ✅ En rango óptimo
- **Desviación estándar** y coeficiente de variación
- **Estabilidad de parámetros** (estable/moderado/variable)

## 🛠️ Tecnologías

- **React 18** con TypeScript
- **Tailwind CSS** para diseño responsivo
- **Recharts** para visualizaciones
- **Papa Parse** para procesamiento de CSV
- **Lucide React** para iconografía

## 🚀 Instalación y Uso

### Instalación
```bash
npm install
npm start
```

### Cargar Datos
1. Usa el panel lateral izquierdo para cargar tu archivo P2.csv
2. Los datos se procesarán automáticamente
3. Configura los cultivos por isla si es necesario

### Formato de CSV Esperado
37 columnas con estructura:
```csv
Time,Week Number,I1 Temperatura Promedio,I1 Humedad Promedio,...,I1 Estado Luz,...,CO2 Promedio
```

## 📋 Pestañas Principales

### 1. Análisis Semanal Detallado
- **Gráficos por parámetro**: Valores promedio y tiempo fuera de rango
- **Tablas detalladas** con:
  - Columna independiente de cultivo (🥬/🌿)
  - Tendencias calculadas dinámicamente
  - Sesgo hacia target con íconos específicos
  - Min/Max, % fuera de rango
- **Análisis de horas de luz** con gráfico dedicado

### 2. Comparación
- Selección de dos semanas para comparar
- Análisis de diferencias absolutas y porcentuales
- Interpretación automática de tendencias

### 3. Evolución Temporal
- **Configuración flexible**:
  - Selección múltiple de islas
  - Checkbox de "📊 Promedio" independiente
  - Rango de semanas personalizable
- **5 Gráficos especializados**:
  - 🌡️ Temperatura - Tiempo Fuera de Rango
  - 💧 Humedad - Tiempo Fuera de Rango
  - 🌿 VPD - Tiempo Fuera de Rango
  - 🌬️ CO2 - Tiempo Fuera de Rango (promedio de parcela)
  - 💡 Evolución del Uso de Luces (% de tiempo encendidas)

### 4. Debug
- Vista de datos raw para verificación
- Cálculos detallados para troubleshooting

## 🎯 Targets de Cultivo por Parcela

### Parcela 2 - Engorda (Islas 1-6)

#### Islas 1 y 2 (Lechuga)
- **Día**: Temp 22-23.7°C, Hum 60-68%, VPD 0.85-1.2
- **Noche**: Temp 18.7-20°C, Hum 65-74%, VPD 0.85-1.2
- **CO2**: 950-1100 ppm (toda la parcela)

#### Isla 3 (Lechuga - Almácigo)
- **Día**: Temp 22.5-23.5°C, Hum 60-72%, VPD 0.85-1.2
- **Noche**: Temp 18.7-20°C, Hum 65-74%, VPD 0.85-1.2

#### Isla 4 (Albahaca)
- **Día**: Temp 22.8-23.7°C, Hum 60-65%, VPD 0.85-1.2
- **Noche**: Temp 18.7-20°C, Hum 65-74%, VPD 0.85-1.2

#### Islas 5 y 6 (Albahaca - Sector B)
- **Día**: Temp 22.5-24.2°C, Hum 72-80%, VPD 0.75-1.4
- **Noche**: Temp 18.7-20°C, Hum 74-82%, VPD 0.75-1.4

## 📅 Sistema de Semanas

- **2024**: Semana 1 = 01-07 enero, Semana 53 = solo lunes y martes
- **2025**: Semana 1 = 01-05 enero (miércoles a domingo)
- **Cálculo automático** basado en columna "Week Number" del CSV

## 🔄 Proceso de Cultivo

### Ciclo Completo (6 semanas total)
1. **Germinación**: 1 semana (sin datos)
2. **Almácigo**: 3 semanas (solo Isla 3)
3. **Engorda**: 3 semanas (Islas 1, 2, 5, 6)

### Patrón de Cosecha Rotativo
- **Semana 1**: Cosecha Isla 1 + 1/3 Isla 6
- **Semana 2**: Cosecha Isla 5 + 1/3 Isla 6  
- **Semana 3**: Cosecha Isla 2 + 1/3 Isla 6
- **Análisis completo**: A partir de semana 6 (datos completos)

## ⚙️ Configuración Avanzada

### Horarios de Planta (configurable en sidebar)
- **Día planta**: 23:00 - 17:00 (18h/día)
- **Noche planta**: 17:00 - 23:00 (6h/día)
- **Target luces**: 126h/semana (100%)

### Cultivos por Isla (configurable)
- **Lechuga**: Islas 1, 2, 3 (configuración por defecto)
- **Albahaca**: Islas 4, 5, 6 (configuración por defecto)
- **Targets dinámicos** según cultivo seleccionado

## 🎨 Interfaz de Usuario

### Características UX
- **Sidebar persistente** con configuraciones
- **Navegación por tabs** organizada por funcionalidad
- **Estados visuales** con colores semánticos
- **Tooltips informativos** con recomendaciones

### Análisis Visual
- **Gráficos interactivos** con Recharts
- **Tablas responsivas** con código de colores
- **Líneas de promedio** diferenciadas visualmente
- **Íconos semánticos** para interpretación rápida

## 📱 Diseño Responsivo

- **Mobile-first**: Optimizado para dispositivos móviles
- **Layouts adaptativos** para tablets y desktop
- **Componentes flexibles** que se ajustan al contenido
- **Grids responsivos** para visualización óptima

## 🔧 Estructura del Proyecto

```
src/
├── components/           # Componentes React
│   ├── ComprehensiveWeeklyAnalysis.tsx
│   ├── EvolutionChart.tsx
│   ├── ComparisonToolV2.tsx
│   ├── LightHoursChart.tsx
│   └── ...
├── utils/               # Utilidades y procesamiento
│   ├── dataProcessor.ts # Lógica principal de análisis
│   └── constants.ts     # Targets y configuraciones
├── types/               # Definiciones TypeScript
│   └── data.ts
└── hooks/               # React hooks personalizados
    └── usePersistentState.ts
```

## 🚀 Próximas Funcionalidades (Roadmap)

### Expansión Multi-Parcela
- **Parcela 1, 3**: Integración de datos adicionales
- **Sala Almácigo**: Análisis de 4 islas de almácigo
- **Dashboard unificado**: Vista ejecutiva de todas las parcelas
- **Comparaciones entre parcelas**: P1 vs P2 vs P3

### Análisis Avanzado
- **Correlaciones entre parámetros**
- **Predicciones de rendimiento**
- **Alertas automáticas**
- **Reportes automatizados**

---

**Contexto**: Desarrollado para análisis de Parcela 2 - Sistema de cultivo vertical hidropónico especializado en lechugas (Jagger, Bassari, Flandria, Scamander) y albahaca, con enfoque en optimización del rendimiento y monitoreo continuo de parámetros ambientales.

**Ingeniero a cargo**: PhD en Agricultura Vertical, especialista en equipos Trane VRF y data science aplicado a cultivos hidropónicos.