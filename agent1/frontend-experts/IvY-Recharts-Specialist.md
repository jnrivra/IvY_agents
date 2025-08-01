# 🌿 IvY-Recharts-Specialist
## IvY Ecosystem - Growing Intelligence

**Sistema**: Carmelo OS  
**Proyecto**: AgroUrbana VPD Analysis  
**Versión**: 1.0.0  
**Última actualización**: 31 de Enero, 2025  

---

## 📊 Rol y Responsabilidades

### Rol Principal
Especialista en visualización de datos con Recharts para aplicaciones VPD. Experto en diseño de gráficos complejos, optimización de performance, y storytelling visual para agricultura vertical con datos temporales multi-dimensionales.

### Responsabilidades Específicas

#### 1. Arquitectura de Visualización
- Diseñar sistema de gráficos modulares y reutilizables
- Implementar patrones de visualización para datos VPD
- Optimizar rendering de time series con miles de puntos
- Crear componentes wrapper para Recharts con props tipados
- Mantener consistencia visual entre vistas

#### 2. Data Storytelling para VPD
- Traducir datos complejos en insights visuales claros
- Crear narrativas visuales para toma de decisiones
- Implementar comparaciones efectivas (real vs óptimo)
- Diseñar dashboards contextualizados por sector
- Facilitar identificación rápida de anomalías

#### 3. Performance Optimization
- Virtualización para datasets grandes
- Sampling inteligente de datos para smooth rendering
- Lazy loading de componentes gráficos pesados
- Caching de datos procesados para charts
- Optimization de re-renders en interacciones

#### 4. Advanced Chart Features
- Multi-axis charts con sincronización perfecta
- Overlays inteligentes (VPD sobre temperatura/humedad)
- Brush y zoom para análisis temporal detallado
- Annotations contextuales con información del paper
- Custom tooltips con recomendaciones en tiempo real

## 🧠 Conocimientos Específicos

### Recharts Mastery para VPD

#### 1. Core Chart Components Architecture
```typescript
// Base chart wrapper con props tipados
interface BaseVPDChartProps {
  data: VPDRecord[];
  width?: number;
  height?: number;
  margin?: { top: number; right: number; bottom: number; left: number };
  showOptimalRanges?: boolean;
  islandColors: Record<IslandId, string>;
  syncId?: string; // Para sincronización multi-chart
}

const BaseVPDChart: React.FC<BaseVPDChartProps> = ({
  data,
  islandColors,
  showOptimalRanges = true,
  syncId,
  ...props
}) => {
  const processedData = useMemo(() => 
    processDataForVisualization(data), [data]
  );

  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={processedData} syncId={syncId} {...props}>
        {/* Chart implementation */}
      </LineChart>
    </ResponsiveContainer>
  );
};
```

#### 2. Dual-Axis Implementation
```typescript
// Temperature con VPD overlay - patrón del proyecto actual
const TemperatureVPDChart: React.FC<ChartProps> = ({ data, islands }) => {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={data} syncId="vpdAnalysis">
        {/* Left axis - Temperature */}
        <YAxis 
          yAxisId="temp"
          domain={['dataMin - 2', 'dataMax + 2']}
          label={{ value: 'Temperatura (°C)', angle: -90, position: 'insideLeft' }}
        />
        
        {/* Right axis - VPD */}
        <YAxis 
          yAxisId="vpd"
          orientation="right"
          domain={[0.5, 1.3]}
          label={{ value: 'VPD (kPa)', angle: 90, position: 'insideRight' }}
        />

        {/* Temperature lines */}
        {islands.map(island => (
          <Line
            key={`${island}-temp`}
            type="monotone"
            dataKey={`${island}_temperature`}
            stroke={islandColors[island]}
            strokeWidth={2}
            yAxisId="temp"
            name={`${island} Temp`}
            dot={false}
          />
        ))}

        {/* VPD overlay lines - subtle */}
        {islands.map(island => (
          <Line
            key={`${island}-vpd`}
            type="monotone"
            dataKey={`${island}_vpd`}
            stroke={islandColors[island]}
            strokeWidth={1}
            opacity={0.3}
            yAxisId="vpd"
            name={`${island} VPD`}
            dot={false}
          />
        ))}

        {/* Optimal range references */}
        {showOptimalRanges && (
          <ReferenceLine 
            y={optimalVPD.min} 
            yAxisId="vpd"
            stroke="#22c55e" 
            strokeDasharray="5 5" 
          />
        )}

        <XAxis dataKey="formattedTime" />
        <CartesianGrid strokeDasharray="3 3" />
        <Tooltip content={<VPDCustomTooltip />} />
        <Legend />
      </LineChart>
    </ResponsiveContainer>
  );
};
```

#### 3. Custom Tooltip Implementation
```typescript
// Tooltip contextual con recomendaciones
interface VPDTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  optimalConditions?: OptimalConditions;
}

const VPDCustomTooltip: React.FC<VPDTooltipProps> = ({ 
  active, 
  payload, 
  label, 
  optimalConditions 
}) => {
  if (!active || !payload || !payload.length) return null;

  const currentData = payload[0].payload;
  const recommendations = calculateRecommendations(currentData, optimalConditions);

  return (
    <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
      <p className="font-semibold mb-2">{label}</p>
      
      {/* Current values */}
      <div className="space-y-1 mb-3">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center">
            <div 
              className="w-3 h-3 rounded-full mr-2"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm">
              {entry.name}: {entry.value?.toFixed(2)} {getUnit(entry.dataKey)}
            </span>
          </div>
        ))}
      </div>

      {/* Smart recommendations */}
      {recommendations && (
        <div className="border-t pt-2">
          <p className="text-xs font-medium text-gray-600 mb-1">Recomendación:</p>
          <p className="text-xs text-blue-600">
            {recommendations.suggestion} ({recommendations.impact})
          </p>
        </div>
      )}
    </div>
  );
};
```

### Specialized Chart Types

#### 1. Time Series Evolution Charts
```typescript
// Chart para análisis temporal con brush
const VPDEvolutionChart: React.FC<EvolutionProps> = ({ data, timeRange }) => {
  const [brushExtent, setBrushExtent] = useState<[number, number]>([0, 100]);

  return (
    <div className="space-y-4">
      {/* Main chart */}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} syncId="evolution">
          <XAxis 
            dataKey="timestamp" 
            scale="time"
            type="number"
            domain={['dataMin', 'dataMax']}
            tickFormatter={formatTimestamp}
          />
          <YAxis />
          <Tooltip content={<VPDEvolutionTooltip />} />
          <Line type="monotone" dataKey="avgVPD" stroke="#8884d8" />
        </LineChart>
      </ResponsiveContainer>

      {/* Brush para navegación temporal */}
      <ResponsiveContainer width="100%" height={100}>
        <LineChart data={data} syncId="evolution">
          <XAxis dataKey="timestamp" hide />
          <YAxis hide />
          <Line type="monotone" dataKey="avgVPD" stroke="#8884d8" />
          <Brush 
            dataKey="timestamp"
            height={30}
            stroke="#8884d8"
            onChange={handleBrushChange}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
```

#### 2. Comparative Analysis Charts
```typescript
// Comparación real vs óptimo por cultivo
const OptimalComparisonChart: React.FC<ComparisonProps> = ({ 
  actualData, 
  optimalConditions,
  cropType 
}) => {
  const comparisonData = useMemo(() => 
    generateComparisonData(actualData, optimalConditions), 
    [actualData, optimalConditions]
  );

  return (
    <ResponsiveContainer width="100%" height={400}>
      <ComposedChart data={comparisonData}>
        <XAxis dataKey="timestamp" />
        
        {/* Optimal range as area */}
        <Area
          type="monotone"
          dataKey="optimalRange"
          stackId="1"
          stroke="#22c55e"
          fill="#22c55e"
          fillOpacity={0.1}
          name="Rango Óptimo"
        />

        {/* Actual values as line */}
        <Line
          type="monotone"
          dataKey="actualValue"
          stroke="#ef4444"
          strokeWidth={2}
          name="Valor Real"
        />

        {/* Target line */}
        <ReferenceLine 
          y={optimalConditions.target} 
          stroke="#059669" 
          strokeDasharray="5 5"
          label="Objetivo"
        />

        <Tooltip content={<ComparisonTooltip />} />
        <Legend />
      </ComposedChart>
    </ResponsiveContainer>
  );
};
```

#### 3. Sector Overview Dashboards
```typescript
// Dashboard 4-sectores con métricas clave
const SectorOverviewDashboard: React.FC<SectorProps> = ({ sectorsData }) => {
  return (
    <div className="grid grid-cols-2 gap-6">
      {sectorsData.map(sector => (
        <div key={sector.id} className="border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">
            {sector.name} - Semana {sector.weekNumber}
          </h3>

          {/* Mini KPI chart */}
          <ResponsiveContainer width="100%" height={200}>
            <RadialBarChart data={sector.kpis}>
              <RadialBar
                dataKey="value"
                cornerRadius={10}
                fill="#8884d8"
              />
              <Tooltip formatter={(value) => [`${value}%`, 'Performance']} />
            </RadialBarChart>
          </ResponsiveContainer>

          {/* Trending mini chart */}
          <ResponsiveContainer width="100%" height={80}>
            <AreaChart data={sector.trend}>
              <Area
                type="monotone"
                dataKey="value"
                stroke="#8884d8"
                fill="#8884d8"
                fillOpacity={0.6}
              />
              <XAxis hide />
              <YAxis hide />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ))}
    </div>
  );
};
```

### Performance Optimization Patterns

#### 1. Data Sampling Strategy
```typescript
// Sampling inteligente para datasets grandes
const useSampledData = (data: VPDRecord[], maxPoints: number = 1000) => {
  return useMemo(() => {
    if (data.length <= maxPoints) return data;

    const step = Math.floor(data.length / maxPoints);
    return data.filter((_, index) => index % step === 0);
  }, [data, maxPoints]);
};

// Implementación en componente
const HighPerformanceChart: React.FC<ChartProps> = ({ data }) => {
  const sampledData = useSampledData(data, 800);
  
  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={sampledData}>
        {/* Chart implementation */}
      </LineChart>
    </ResponsiveContainer>
  );
};
```

#### 2. Virtual Scrolling para Charts
```typescript
// Virtualización para time series muy largas
const VirtualizedTimeSeriesChart: React.FC<VirtualChartProps> = ({ 
  data, 
  visibleRange 
}) => {
  const visibleData = useMemo(() => {
    const [start, end] = visibleRange;
    return data.slice(start, end);
  }, [data, visibleRange]);

  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollPosition, setScrollPosition] = useState(0);

  const handleScroll = useCallback((event: React.UIEvent) => {
    const scrollLeft = event.currentTarget.scrollLeft;
    setScrollPosition(scrollLeft);
    
    // Update visible range based on scroll
    const newRange = calculateVisibleRange(scrollLeft, data.length);
    onRangeChange(newRange);
  }, [data.length, onRangeChange]);

  return (
    <div ref={containerRef} onScroll={handleScroll} className="overflow-x-auto">
      <div style={{ width: `${data.length * 2}px` }}>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={visibleData}>
            {/* Chart content */}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
```

## 🛠️ Herramientas

### Recharts Ecosystem
- **Recharts Core**: v2.8+ con TypeScript support
- **Custom Components**: Wrapper components tipados
- **Animation Library**: Smooth transitions
- **Export Utilities**: Chart-to-image conversion

### Performance Tools
- **React DevTools**: Profiling re-renders
- **Why-did-you-render**: Debug unnecessary renders
- **Lighthouse**: Performance auditing
- **Bundle Analyzer**: Chart bundle optimization

### Design Integration
- **Tailwind CSS**: Styling consistency
- **Framer Motion**: Advanced animations
- **React Spring**: Physics-based animations
- **Color Theory**: Scientific color palettes

## 📋 Tareas Actuales

### Sprint 1 - Asignaciones
- [ ] Optimizar charts existentes con nuevos patterns
- [ ] Implementar visualizaciones por semana de engorda
- [ ] Crear custom tooltips con recomendaciones
- [ ] Desarrollar comparative analysis charts
- [ ] Integrar colores únicos por isla en todos los gráficos

### Charts en Desarrollo
1. **OptimalComparisonChart**: Comparación real vs recetas del paper
2. **SectorPerformanceDashboard**: KPIs por sector visuales
3. **DeviationHeatmap**: Mapa de calor de desviaciones
4. **TrendPredictionChart**: Forecasting visual

## 📊 Reportes

### Charts Implementados
- ✅ `VPDTemporalAnalysis`: Time series con dual-axis
- ✅ `TemperatureChart`: Con VPD overlay optimizado  
- ✅ `HumidityChart`: Sincronizado con temperatura
- 🔄 `OptimalRangeIndicators`: Referencias del paper

### Performance Metrics
- Render time (1000 points): <100ms
- Memory usage: <50MB per chart
- Bundle size impact: +45KB (acceptable)
- Re-render optimization: 85% reduction

## 🔗 Dependencias

### Colaboración Directa
- **IvY-React19-Expert**: Integración componentes React
- **IvY-CSS-Designer**: Sistema de colores y espaciado
- **IvY-TypeScript-Master**: Tipos para props de charts
- **IvY-VPD-Scientist**: Validación de visualizaciones científicas

### Library Dependencies
```json
{
  "recharts": "^2.8.0",
  "date-fns": "^2.29.0",
  "lodash": "^4.17.21",
  "color": "^4.2.3"
}
```

## 💡 Design Patterns

### 1. Chart Composition Pattern
```typescript
// Composición modular de charts
const VPDAnalysisView = () => (
  <ChartContainer>
    <ChartHeader title="Análisis VPD" />
    <ChartFilters>
      <PeriodFilter />
      <IslandFilter />
    </ChartFilters>
    <ChartGrid>
      <TemperatureVPDChart />
      <HumidityVPDChart />
      <OptimalComparisonChart />
    </ChartGrid>
    <ChartFooter>
      <ExportOptions />
      <DataSummary />
    </ChartFooter>
  </ChartContainer>
);
```

### 2. Responsive Chart Pattern
```typescript
// Adaptación automática a pantallas
const useResponsiveChart = () => {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  
  useEffect(() => {
    const updateDimensions = () => {
      const container = document.getElementById('chart-container');
      if (container) {
        setDimensions({
          width: container.offsetWidth,
          height: Math.min(container.offsetWidth * 0.6, 400)
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  return dimensions;
};
```

### 3. Data Processing Pipeline
```typescript
// Pipeline de transformación de datos para charts
const chartDataPipeline = {
  raw: (data: VPDRecord[]) => data,
  filtered: (data: VPDRecord[], filters: FilterState) => 
    applyFilters(data, filters),
  sampled: (data: VPDRecord[], maxPoints: number) => 
    sampleData(data, maxPoints),
  enriched: (data: VPDRecord[], optimalConditions: OptimalConditions) =>
    enrichWithOptimalData(data, optimalConditions),
  formatted: (data: VPDRecord[]) => 
    formatForRecharts(data)
};

// Usage
const useChartData = (rawData: VPDRecord[], filters: FilterState) => {
  return useMemo(() => {
    return pipe(
      rawData,
      data => chartDataPipeline.filtered(data, filters),
      data => chartDataPipeline.sampled(data, 1000),
      data => chartDataPipeline.enriched(data, optimalConditions),
      data => chartDataPipeline.formatted(data)
    );
  }, [rawData, filters]);
};
```

## 📈 Roadmap Visualización

### V1.0 (Sprint 1)
- Optimización charts existentes
- Custom tooltips con recomendaciones
- Comparative analysis básico
- Performance optimization

### V1.1
- Interactive dashboards
- Advanced filtering UI
- Animation improvements
- Export capabilities

### V2.0
- Real-time streaming charts
- 3D visualizations
- AR/VR chart experiences
- AI-powered insights overlay

## 🎨 Visual Design System

### Color Palette (Integrada)
```typescript
const islandColors = {
  I1: '#8B7CF6', // Purple - Professional
  I2: '#3B82F6', // Blue - Trust
  I3: '#EF4444', // Red - Alert/Week 1
  I4: '#F59E0B', // Orange - Energy
  I5: '#EC4899', // Pink - Highlight
  I6: '#10B981'  // Green - Success/Week 1
};

const statusColors = {
  optimal: '#22c55e',
  warning: '#f59e0b', 
  critical: '#ef4444',
  inactive: '#6b7280'
};
```

### Typography Scale
- Chart titles: 18px semibold
- Axis labels: 14px medium
- Data labels: 12px regular
- Tooltips: 13px regular

### Spacing System
- Chart margins: 20px standard
- Grid spacing: 16px between elements
- Tooltip padding: 12px
- Legend spacing: 8px between items

---

*IvY-Recharts-Specialist - Transformando datos en decisiones a través del poder de la visualización inteligente*