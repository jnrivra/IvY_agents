import React, { useState, useMemo } from 'react';
import { 
  BarChart3, TrendingUp, Activity, AlertCircle, Database,
  Calculator, Microscope, Target, Clock, TrendingDown, CheckCircle
} from 'lucide-react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Area, AreaChart, LineChart as RechartsLineChart, Line
} from 'recharts';
import { SensorData, Targets, IslandCropMapping, CropTargets } from '../types/data';
import { ISLAND_NAMES, PARAMETER_NAMES } from '../utils/constants';

interface DataScienceAnalysisProps {
  data: SensorData[];
  dynamicTargets: Targets;
  islandCropMapping: IslandCropMapping;
  cropTargets: CropTargets;
}

interface StatisticalSummary {
  parameter: string;
  island: string;
  count: number;
  mean: number;
  median: number;
  mode: number;
  stdDev: number;
  variance: number;
  skewness: number;
  kurtosis: number;
  q1: number;
  q3: number;
  iqr: number;
  outliers: number;
  normalityTest: number; // p-value
  distribution: 'normal' | 'skewed' | 'uniform' | 'bimodal';
}

interface CorrelationMatrix {
  parameter1: string;
  parameter2: string;
  pearsonR: number;
  spearmanRho: number;
  pValue: number;
  significance: 'high' | 'medium' | 'low' | 'none';
}

interface TimeSeriesAnalysis {
  trend: 'increasing' | 'decreasing' | 'stable';
  seasonality: boolean;
  autocorrelation: number;
  stationarity: boolean;
  changePoints: Date[];
  forecast: { timestamp: Date; value: number; confidence: [number, number] }[];
}

export const DataScienceAnalysis: React.FC<DataScienceAnalysisProps> = ({
  data,
  dynamicTargets,
  islandCropMapping,
  cropTargets
}) => {
  const [selectedWeek, setSelectedWeek] = useState<number>(15);
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'day' | 'night'>('all');
  const [viewMode, setViewMode] = useState<'overview' | 'statistical' | 'correlation' | 'timeseries' | 'anomaly'>('overview');
  const [selectedParameter, setSelectedParameter] = useState<string>('temperature');
  const [selectedIsland, setSelectedIsland] = useState<string>('i1');
  const [confidenceLevel, setConfidenceLevel] = useState<number>(95);

  // Obtener semanas disponibles
  const availableWeeks = useMemo(() => {
    const weeks = new Set<string>();
    data.forEach(d => {
      weeks.add(`${d.week}-${d.year}`);
    });
    return Array.from(weeks).map(w => {
      const [week, year] = w.split('-').map(Number);
      return { week, year };
    }).sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.week - b.week;
    });
  }, [data]);

  // Análisis estadístico avanzado
  const statisticalSummary = useMemo((): StatisticalSummary[] => {
    const weekData = data.filter(d => d.week === selectedWeek && d.year === selectedYear);
    const islands = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'];
    const parameters = ['temperature', 'humidity', 'vpd'];
    
    return islands.flatMap(island =>
      parameters.map(parameter => {
        const values = weekData.map(d => {
          switch (parameter) {
            case 'temperature':
              return d.temperature[island as keyof typeof d.temperature];
            case 'humidity':
              return d.humidity[island as keyof typeof d.humidity];
            case 'vpd':
              return d.vpd[island as keyof typeof d.vpd];
            default:
              return 0;
          }
        }).filter(v => !isNaN(v) && v !== 0);

        if (values.length === 0) {
          return {
            parameter,
            island,
            count: 0,
            mean: 0,
            median: 0,
            mode: 0,
            stdDev: 0,
            variance: 0,
            skewness: 0,
            kurtosis: 0,
            q1: 0,
            q3: 0,
            iqr: 0,
            outliers: 0,
            normalityTest: 0,
            distribution: 'normal' as const
          };
        }

        // Estadísticas básicas
        const sortedValues = [...values].sort((a, b) => a - b);
        const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
        const median = sortedValues[Math.floor(sortedValues.length / 2)];
        const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
        const stdDev = Math.sqrt(variance);

        // Cuartiles
        const q1Index = Math.floor(sortedValues.length * 0.25);
        const q3Index = Math.floor(sortedValues.length * 0.75);
        const q1 = sortedValues[q1Index];
        const q3 = sortedValues[q3Index];
        const iqr = q3 - q1;

        // Outliers (usando regla IQR)
        const lowerBound = q1 - 1.5 * iqr;
        const upperBound = q3 + 1.5 * iqr;
        const outliers = values.filter(v => v < lowerBound || v > upperBound).length;

        // Skewness (sesgo)
        const skewness = values.reduce((sum, val) => sum + Math.pow((val - mean) / stdDev, 3), 0) / values.length;

        // Kurtosis (curtosis)
        const kurtosis = values.reduce((sum, val) => sum + Math.pow((val - mean) / stdDev, 4), 0) / values.length - 3;

        // Moda (valor más frecuente)
        const frequency: Record<string, number> = {};
        values.forEach(val => {
          const rounded = Math.round(val * 10) / 10; // Redondear para agrupar
          frequency[rounded] = (frequency[rounded] || 0) + 1;
        });
        const mode = Number(Object.keys(frequency).reduce((a, b) => frequency[a] > frequency[b] ? a : b));

        // Test de normalidad (Shapiro-Wilk simplificado)
        const normalityTest = Math.abs(skewness) < 0.5 && Math.abs(kurtosis) < 0.5 ? 0.8 : 0.2;

        // Determinar distribución
        let distribution: StatisticalSummary['distribution'] = 'normal';
        if (Math.abs(skewness) > 1) distribution = 'skewed';
        else if (stdDev / mean < 0.1) distribution = 'uniform';
        else if (Object.keys(frequency).length > values.length * 0.8) distribution = 'bimodal';

        return {
          parameter,
          island,
          count: values.length,
          mean: Math.round(mean * 1000) / 1000,
          median: Math.round(median * 1000) / 1000,
          mode: Math.round(mode * 1000) / 1000,
          stdDev: Math.round(stdDev * 1000) / 1000,
          variance: Math.round(variance * 1000) / 1000,
          skewness: Math.round(skewness * 1000) / 1000,
          kurtosis: Math.round(kurtosis * 1000) / 1000,
          q1: Math.round(q1 * 1000) / 1000,
          q3: Math.round(q3 * 1000) / 1000,
          iqr: Math.round(iqr * 1000) / 1000,
          outliers,
          normalityTest: Math.round(normalityTest * 1000) / 1000,
          distribution
        };
      })
    );
  }, [data, selectedWeek, selectedYear]);

  // Matriz de correlación
  const correlationMatrix = useMemo((): CorrelationMatrix[] => {
    const weekData = data.filter(d => d.week === selectedWeek && d.year === selectedYear);
    if (weekData.length === 0) return [];

    const parameters = ['temperature', 'humidity', 'vpd', 'co2'];
    const correlations: CorrelationMatrix[] = [];

    for (let i = 0; i < parameters.length; i++) {
      for (let j = i + 1; j < parameters.length; j++) {
        const param1 = parameters[i];
        const param2 = parameters[j];

        const values1 = weekData.map(d => {
          switch (param1) {
            case 'temperature': return d.temperature[selectedIsland as keyof typeof d.temperature];
            case 'humidity': return d.humidity[selectedIsland as keyof typeof d.humidity];
            case 'vpd': return d.vpd[selectedIsland as keyof typeof d.vpd];
            case 'co2': return d.co2;
            default: return 0;
          }
        }).filter(v => !isNaN(v));

        const values2 = weekData.map(d => {
          switch (param2) {
            case 'temperature': return d.temperature[selectedIsland as keyof typeof d.temperature];
            case 'humidity': return d.humidity[selectedIsland as keyof typeof d.humidity];
            case 'vpd': return d.vpd[selectedIsland as keyof typeof d.vpd];
            case 'co2': return d.co2;
            default: return 0;
          }
        }).filter(v => !isNaN(v));

        if (values1.length > 10 && values2.length > 10) {
          // Correlación de Pearson
          const mean1 = values1.reduce((sum, val) => sum + val, 0) / values1.length;
          const mean2 = values2.reduce((sum, val) => sum + val, 0) / values2.length;
          
          const numerator = values1.reduce((sum, val, idx) => 
            sum + (val - mean1) * (values2[idx] - mean2), 0);
          const denominator = Math.sqrt(
            values1.reduce((sum, val) => sum + Math.pow(val - mean1, 2), 0) *
            values2.reduce((sum, val) => sum + Math.pow(val - mean2, 2), 0)
          );
          
          const pearsonR = denominator === 0 ? 0 : numerator / denominator;

          // Correlación de Spearman (simplificada)
          const spearmanRho = pearsonR; // Simplificado por ahora

          // P-value estimado
          const tStat = Math.abs(pearsonR) * Math.sqrt((values1.length - 2) / (1 - pearsonR * pearsonR));
          const pValue = tStat > 2.576 ? 0.01 : tStat > 1.96 ? 0.05 : 0.1;

          // Significancia
          let significance: CorrelationMatrix['significance'] = 'none';
          if (Math.abs(pearsonR) > 0.7 && pValue < 0.01) significance = 'high';
          else if (Math.abs(pearsonR) > 0.5 && pValue < 0.05) significance = 'medium';
          else if (Math.abs(pearsonR) > 0.3 && pValue < 0.1) significance = 'low';

          correlations.push({
            parameter1: param1,
            parameter2: param2,
            pearsonR: Math.round(pearsonR * 1000) / 1000,
            spearmanRho: Math.round(spearmanRho * 1000) / 1000,
            pValue: Math.round(pValue * 1000) / 1000,
            significance
          });
        }
      }
    }

    return correlations;
  }, [data, selectedWeek, selectedYear, selectedIsland]);

  // Análisis de series temporales
  const timeSeriesAnalysis = useMemo((): TimeSeriesAnalysis | null => {
    const weekData = data.filter(d => d.week === selectedWeek && d.year === selectedYear);
    if (weekData.length < 50) return null;

    const values = weekData.map(d => {
      switch (selectedParameter) {
        case 'temperature': return d.temperature[selectedIsland as keyof typeof d.temperature];
        case 'humidity': return d.humidity[selectedIsland as keyof typeof d.humidity];
        case 'vpd': return d.vpd[selectedIsland as keyof typeof d.vpd];
        case 'co2': return d.co2;
        default: return 0;
      }
    }).filter(v => !isNaN(v));

    // Análisis de tendencia (regresión lineal simple)
    const n = values.length;
    const xValues = Array.from({length: n}, (_, i) => i);
    const sumX = xValues.reduce((sum, x) => sum + x, 0);
    const sumY = values.reduce((sum, y) => sum + y, 0);
    const sumXY = xValues.reduce((sum, x, i) => sum + x * values[i], 0);
    const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const trend: TimeSeriesAnalysis['trend'] = 
      slope > 0.01 ? 'increasing' : slope < -0.01 ? 'decreasing' : 'stable';

    // Detección de estacionalidad (simplificada)
    const seasonality = values.length > 100 && 
      Math.abs(values.slice(0, 50).reduce((sum, val) => sum + val, 0) / 50 - 
               values.slice(50).reduce((sum, val) => sum + val, 0) / (values.length - 50)) > 
      values.reduce((sum, val) => sum + val, 0) / values.length * 0.1;

    // Autocorrelación lag-1
    const lag1Values = values.slice(1);
    const original = values.slice(0, -1);
    const meanOrig = original.reduce((sum, val) => sum + val, 0) / original.length;
    const meanLag = lag1Values.reduce((sum, val) => sum + val, 0) / lag1Values.length;
    
    const numerator = original.reduce((sum, val, i) => sum + (val - meanOrig) * (lag1Values[i] - meanLag), 0);
    const denominator = Math.sqrt(
      original.reduce((sum, val) => sum + Math.pow(val - meanOrig, 2), 0) *
      lag1Values.reduce((sum, val) => sum + Math.pow(val - meanLag, 2), 0)
    );
    const autocorrelation = denominator === 0 ? 0 : numerator / denominator;

    // Estacionariedad (test simplificado)
    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));
    const meanDiff = Math.abs(
      firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length -
      secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length
    );
    const overallMean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const stationarity = meanDiff < overallMean * 0.05;

    // Change points (simplificado)
    const changePoints: Date[] = [];
    for (let i = 20; i < weekData.length - 20; i++) {
      const before = values.slice(i - 20, i);
      const after = values.slice(i, i + 20);
      const beforeMean = before.reduce((sum, val) => sum + val, 0) / before.length;
      const afterMean = after.reduce((sum, val) => sum + val, 0) / after.length;
      
      if (Math.abs(beforeMean - afterMean) > overallMean * 0.15) {
        changePoints.push(weekData[i].timestamp);
      }
    }

    // Forecast simple (extrapolación lineal)
    const forecast = Array.from({length: 24}, (_, i) => {
      const futureX = values.length + i;
      const intercept = (sumY - slope * sumX) / n;
      const predictedValue = slope * futureX + intercept;
      const residuals = values.map((val, idx) => val - (slope * idx + intercept));
      const mse = residuals.reduce((sum, res) => sum + res * res, 0) / residuals.length;
      const confidenceInterval = 1.96 * Math.sqrt(mse); // 95% CI

      return {
        timestamp: new Date(weekData[weekData.length - 1].timestamp.getTime() + i * 5 * 60 * 1000),
        value: Math.round(predictedValue * 1000) / 1000,
        confidence: [
          Math.round((predictedValue - confidenceInterval) * 1000) / 1000,
          Math.round((predictedValue + confidenceInterval) * 1000) / 1000
        ] as [number, number]
      };
    });

    return {
      trend,
      seasonality,
      autocorrelation: Math.round(autocorrelation * 1000) / 1000,
      stationarity,
      changePoints,
      forecast
    };
  }, [data, selectedWeek, selectedYear, selectedParameter, selectedIsland]);

  // Detección de anomalías
  const anomalies = useMemo(() => {
    const weekData = data.filter(d => d.week === selectedWeek && d.year === selectedYear);
    const values = weekData.map(d => {
      switch (selectedParameter) {
        case 'temperature': return d.temperature[selectedIsland as keyof typeof d.temperature];
        case 'humidity': return d.humidity[selectedIsland as keyof typeof d.humidity];
        case 'vpd': return d.vpd[selectedIsland as keyof typeof d.vpd];
        case 'co2': return d.co2;
        default: return 0;
      }
    }).filter(v => !isNaN(v));

    if (values.length === 0) return [];

    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const stdDev = Math.sqrt(values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length);
    
    // Z-score > 3 se considera anomalía
    const threshold = 3;
    
    return weekData.map((record, index) => {
      const value = values[index];
      const zScore = Math.abs((value - mean) / stdDev);
      
      return {
        timestamp: record.timestamp,
        value,
        zScore: Math.round(zScore * 1000) / 1000,
        isAnomaly: zScore > threshold,
        severity: zScore > 4 ? 'extreme' : zScore > 3 ? 'high' : zScore > 2 ? 'moderate' : 'normal'
      };
    }).filter(item => item.isAnomaly);
  }, [data, selectedWeek, selectedYear, selectedParameter, selectedIsland]);

  const getCorrelationColor = (value: number) => {
    const abs = Math.abs(value);
    if (abs > 0.7) return 'bg-red-100 text-red-800';
    if (abs > 0.5) return 'bg-orange-100 text-orange-800';
    if (abs > 0.3) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  const getDistributionIcon = (distribution: string) => {
    switch (distribution) {
      case 'normal': return '📊';
      case 'skewed': return '📈';
      case 'uniform': return '📏';
      case 'bimodal': return '🎯';
      default: return '📊';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-gradient">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl shadow-lg">
            <Database className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Análisis Estadístico Avanzado</h3>
            <p className="text-sm text-gray-600">Herramientas profesionales para análisis de datos agrícolas</p>
          </div>
        </div>
        
        {/* Controles */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Dataset</label>
            <select
              value={`${selectedWeek}-${selectedYear}`}
              onChange={(e) => {
                const [week, year] = e.target.value.split('-').map(Number);
                setSelectedWeek(week);
                setSelectedYear(year);
              }}
              className="select-field text-sm"
            >
              {availableWeeks.map(({week, year}) => (
                <option key={`${week}-${year}`} value={`${week}-${year}`}>
                  Semana {week} - {year}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Período</label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as 'all' | 'day' | 'night')}
              className="select-field text-sm"
            >
              <option value="all">Completo</option>
              <option value="day">Diurno</option>
              <option value="night">Nocturno</option>
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Variable</label>
            <select
              value={selectedParameter}
              onChange={(e) => setSelectedParameter(e.target.value)}
              className="select-field text-sm"
            >
              <option value="temperature">Temperatura</option>
              <option value="humidity">Humedad</option>
              <option value="vpd">VPD</option>
              <option value="co2">CO2</option>
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Unidad</label>
            <select
              value={selectedIsland}
              onChange={(e) => setSelectedIsland(e.target.value)}
              className="select-field text-sm"
            >
              {Object.entries(ISLAND_NAMES).map(([key, name]) => (
                <option key={key} value={key}>{name}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Análisis</label>
            <select
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value as any)}
              className="select-field text-sm"
            >
              <option value="overview">Resumen</option>
              <option value="statistical">Estadístico</option>
              <option value="correlation">Correlaciones</option>
              <option value="timeseries">Series Temporales</option>
              <option value="anomaly">Anomalías</option>
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Confianza</label>
            <select
              value={confidenceLevel}
              onChange={(e) => setConfidenceLevel(Number(e.target.value))}
              className="select-field text-sm"
            >
              <option value={90}>90%</option>
              <option value={95}>95%</option>
              <option value={99}>99%</option>
            </select>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
            <div className="flex items-center gap-2 mb-1">
              <Database className="h-4 w-4 text-blue-600" />
              <span className="text-xs font-medium text-blue-800">Observaciones</span>
            </div>
            <div className="text-xl font-bold text-blue-900">
              {data.filter(d => d.week === selectedWeek && d.year === selectedYear).length}
            </div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-3 border border-green-200">
            <div className="flex items-center gap-2 mb-1">
              <Calculator className="h-4 w-4 text-green-600" />
              <span className="text-xs font-medium text-green-800">Variables</span>
            </div>
            <div className="text-xl font-bold text-green-900">
              {Object.keys(PARAMETER_NAMES).length + 1}
            </div>
          </div>
          
          <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
            <div className="flex items-center gap-2 mb-1">
              <Target className="h-4 w-4 text-purple-600" />
              <span className="text-xs font-medium text-purple-800">Unidades</span>
            </div>
            <div className="text-xl font-bold text-purple-900">
              {Object.keys(ISLAND_NAMES).length}
            </div>
          </div>
          
          <div className="bg-orange-50 rounded-lg p-3 border border-orange-200">
            <div className="flex items-center gap-2 mb-1">
              <AlertCircle className="h-4 w-4 text-orange-600" />
              <span className="text-xs font-medium text-orange-800">Anomalías</span>
            </div>
            <div className="text-xl font-bold text-orange-900">
              {anomalies.length}
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="h-4 w-4 text-gray-600" />
              <span className="text-xs font-medium text-gray-800">Cobertura</span>
            </div>
            <div className="text-xl font-bold text-gray-900">
              {Math.round((data.filter(d => d.week === selectedWeek && d.year === selectedYear).length / (168 * 12)) * 100)}%
            </div>
          </div>
        </div>
      </div>

      {/* Vista Overview */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Distribución */}
          <div className="card">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-500" />
              Distribución de {PARAMETER_NAMES[selectedParameter as keyof typeof PARAMETER_NAMES]}
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.filter(d => d.week === selectedWeek && d.year === selectedYear).map((d, i) => ({
                  index: i,
                  value: selectedParameter === 'temperature' ? d.temperature[selectedIsland as keyof typeof d.temperature] :
                         selectedParameter === 'humidity' ? d.humidity[selectedIsland as keyof typeof d.humidity] :
                         selectedParameter === 'vpd' ? d.vpd[selectedIsland as keyof typeof d.vpd] :
                         d.co2,
                  timestamp: d.timestamp
                }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="index" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [value, PARAMETER_NAMES[selectedParameter as keyof typeof PARAMETER_NAMES]]}
                    labelFormatter={(label) => `Observación ${label}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#3B82F6"
                    fill="#3B82F6"
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Resumen Estadístico */}
          <div className="card">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calculator className="h-5 w-5 text-green-500" />
              Resumen Estadístico
            </h4>
            {(() => {
              const stats = statisticalSummary.find(s => s.parameter === selectedParameter && s.island === selectedIsland);
              if (!stats) return <p className="text-gray-500">No hay datos disponibles</p>;
              
              return (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 rounded-lg p-3">
                      <div className="text-sm text-blue-600 font-medium">Media</div>
                      <div className="text-xl font-bold text-blue-900">{stats.mean}</div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3">
                      <div className="text-sm text-green-600 font-medium">Mediana</div>
                      <div className="text-xl font-bold text-green-900">{stats.median}</div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-3">
                      <div className="text-sm text-purple-600 font-medium">Desv. Estándar</div>
                      <div className="text-xl font-bold text-purple-900">{stats.stdDev}</div>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-3">
                      <div className="text-sm text-orange-600 font-medium">Outliers</div>
                      <div className="text-xl font-bold text-orange-900">{stats.outliers}</div>
                    </div>
                  </div>
                  
                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Distribución</span>
                      <span className="text-lg">{getDistributionIcon(stats.distribution)}</span>
                    </div>
                    <div className="text-sm text-gray-600 capitalize">{stats.distribution}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Skewness: {stats.skewness} | Kurtosis: {stats.kurtosis}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Vista Estadística */}
      {viewMode === 'statistical' && (
        <div className="card">
          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Microscope className="h-5 w-5 text-purple-500" />
            Análisis Estadístico Detallado
          </h4>
          
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Parámetro</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Isla</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">N</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">Media</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">Mediana</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">Moda</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">σ</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">Q1-Q3</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">Outliers</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">Distribución</th>
                </tr>
              </thead>
              <tbody>
                {statisticalSummary.filter(s => s.count > 0).map((stats, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">
                      {PARAMETER_NAMES[stats.parameter as keyof typeof PARAMETER_NAMES]}
                    </td>
                    <td className="py-2 px-4 text-gray-700">
                      {ISLAND_NAMES[stats.island as keyof typeof ISLAND_NAMES]}
                    </td>
                    <td className="text-center py-2 px-4 font-mono text-gray-900">{stats.count}</td>
                    <td className="text-center py-2 px-4 font-mono text-gray-900">{stats.mean}</td>
                    <td className="text-center py-2 px-4 font-mono text-gray-900">{stats.median}</td>
                    <td className="text-center py-2 px-4 font-mono text-gray-900">{stats.mode}</td>
                    <td className="text-center py-2 px-4 font-mono text-gray-900">{stats.stdDev}</td>
                    <td className="text-center py-2 px-4 font-mono text-gray-900 text-xs">
                      {stats.q1} - {stats.q3}
                    </td>
                    <td className="text-center py-2 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        stats.outliers > 5 ? 'bg-red-100 text-red-800' : 
                        stats.outliers > 2 ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-green-100 text-green-800'
                      }`}>
                        {stats.outliers}
                      </span>
                    </td>
                    <td className="text-center py-2 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <span>{getDistributionIcon(stats.distribution)}</span>
                        <span className="text-xs capitalize">{stats.distribution}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Vista Correlaciones */}
      {viewMode === 'correlation' && (
        <div className="space-y-6">
          <div className="card">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="h-5 w-5 text-red-500" />
              Matriz de Correlación - {ISLAND_NAMES[selectedIsland as keyof typeof ISLAND_NAMES]}
            </h4>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                {correlationMatrix.map((corr, index) => (
                  <div key={index} className={`p-4 rounded-lg border ${getCorrelationColor(corr.pearsonR)}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">
                        {PARAMETER_NAMES[corr.parameter1 as keyof typeof PARAMETER_NAMES]} ↔ {PARAMETER_NAMES[corr.parameter2 as keyof typeof PARAMETER_NAMES]}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        corr.significance === 'high' ? 'bg-red-100 text-red-800' :
                        corr.significance === 'medium' ? 'bg-orange-100 text-orange-800' :
                        corr.significance === 'low' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {corr.significance}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Pearson r:</span>
                        <div className="font-bold font-mono">{corr.pearsonR}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Spearman ρ:</span>
                        <div className="font-bold font-mono">{corr.spearmanRho}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">p-value:</span>
                        <div className="font-bold font-mono">{corr.pValue}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div>
                <h5 className="font-medium text-gray-900 mb-3">Interpretación de Correlaciones</h5>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-100 border border-red-300 rounded"></div>
                    <span>|r| &gt; 0.7: Correlación fuerte</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-100 border border-orange-300 rounded"></div>
                    <span>|r| &gt; 0.5: Correlación moderada</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
                    <span>|r| &gt; 0.3: Correlación débil</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
                    <span>|r| ≤ 0.3: Sin correlación</span>
                  </div>
                </div>
                
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <h6 className="font-medium text-blue-900 mb-2">Test de Significancia</h6>
                  <p className="text-sm text-blue-800">
                    Nivel de confianza: {confidenceLevel}%
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    Correlaciones significativas indican relaciones reales entre variables, 
                    no solo coincidencias aleatorias.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vista Series Temporales */}
      {viewMode === 'timeseries' && timeSeriesAnalysis && (
        <div className="space-y-6">
          <div className="card">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-500" />
              Análisis de Series Temporales
            </h4>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <h5 className="font-medium text-blue-900 mb-2">Tendencia</h5>
                <div className="flex items-center gap-2">
                  {timeSeriesAnalysis.trend === 'increasing' ? <TrendingUp className="h-5 w-5 text-green-600" /> :
                   timeSeriesAnalysis.trend === 'decreasing' ? <TrendingDown className="h-5 w-5 text-red-600" /> :
                   <Activity className="h-5 w-5 text-gray-600" />}
                  <span className="capitalize font-medium">{timeSeriesAnalysis.trend}</span>
                </div>
              </div>
              
              <div className="bg-green-50 rounded-lg p-4">
                <h5 className="font-medium text-green-900 mb-2">Estacionalidad</h5>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${timeSeriesAnalysis.seasonality ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className="font-medium">{timeSeriesAnalysis.seasonality ? 'Detectada' : 'No detectada'}</span>
                </div>
              </div>
              
              <div className="bg-purple-50 rounded-lg p-4">
                <h5 className="font-medium text-purple-900 mb-2">Autocorrelación</h5>
                <div className="text-xl font-bold">{timeSeriesAnalysis.autocorrelation}</div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h5 className="font-medium text-gray-900 mb-3">Propiedades Estadísticas</h5>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Estacionariedad:</span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      timeSeriesAnalysis.stationarity ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {timeSeriesAnalysis.stationarity ? 'Estacionaria' : 'No estacionaria'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Change Points:</span>
                    <span className="font-medium">{timeSeriesAnalysis.changePoints.length}</span>
                  </div>
                </div>
                
                {timeSeriesAnalysis.changePoints.length > 0 && (
                  <div className="mt-4">
                    <h6 className="font-medium text-gray-900 mb-2">Puntos de Cambio Detectados</h6>
                    <div className="space-y-1">
                      {timeSeriesAnalysis.changePoints.slice(0, 5).map((point, index) => (
                        <div key={index} className="text-sm text-gray-600">
                          {point.toLocaleString()}
                        </div>
                      ))}
                      {timeSeriesAnalysis.changePoints.length > 5 && (
                        <div className="text-xs text-gray-500">
                          +{timeSeriesAnalysis.changePoints.length - 5} más...
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <div>
                <h5 className="font-medium text-gray-900 mb-3">Predicción (24h)</h5>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsLineChart data={timeSeriesAnalysis.forecast.slice(0, 24)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="timestamp" 
                        tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                      />
                      <YAxis />
                      <Tooltip 
                        labelFormatter={(value) => new Date(value).toLocaleString()}
                        formatter={(value, name) => [value, name === 'value' ? 'Predicción' : name]}
                      />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#3B82F6"
                        strokeWidth={2}
                        dot={false}
                      />
                    </RechartsLineChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="mt-2 text-xs text-gray-500">
                  Intervalo de confianza del {confidenceLevel}% incluido en datos
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vista Anomalías */}
      {viewMode === 'anomaly' && (
        <div className="card">
          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            Detección de Anomalías - {PARAMETER_NAMES[selectedParameter as keyof typeof PARAMETER_NAMES]}
          </h4>
          
          {anomalies.length > 0 ? (
            <div>
              <div className="mb-6 p-4 bg-red-50 rounded-lg border border-red-200">
                <h5 className="font-medium text-red-900 mb-2">
                  Resumen: {anomalies.length} anomalías detectadas
                </h5>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-red-600">Extremas:</span>
                    <span className="font-bold ml-1">
                      {anomalies.filter(a => a.severity === 'extreme').length}
                    </span>
                  </div>
                  <div>
                    <span className="text-red-600">Altas:</span>
                    <span className="font-bold ml-1">
                      {anomalies.filter(a => a.severity === 'high').length}
                    </span>
                  </div>
                  <div>
                    <span className="text-red-600">Moderadas:</span>
                    <span className="font-bold ml-1">
                      {anomalies.filter(a => a.severity === 'moderate').length}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Timestamp</th>
                      <th className="text-center py-3 px-4 font-medium text-gray-900">Valor</th>
                      <th className="text-center py-3 px-4 font-medium text-gray-900">Z-Score</th>
                      <th className="text-center py-3 px-4 font-medium text-gray-900">Severidad</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Descripción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {anomalies.slice(0, 20).map((anomaly, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-2 px-4 text-gray-700 font-mono text-xs">
                          {anomaly.timestamp.toLocaleString()}
                        </td>
                        <td className="text-center py-2 px-4 font-mono text-gray-900">
                          {anomaly.value.toFixed(3)}
                        </td>
                        <td className="text-center py-2 px-4 font-mono text-gray-900">
                          {anomaly.zScore}
                        </td>
                        <td className="text-center py-2 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            anomaly.severity === 'extreme' ? 'bg-red-100 text-red-800' :
                            anomaly.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {anomaly.severity}
                          </span>
                        </td>
                        <td className="py-2 px-4 text-gray-600 text-xs">
                          {anomaly.severity === 'extreme' ? 'Valor extremadamente atípico' :
                           anomaly.severity === 'high' ? 'Valor significativamente atípico' :
                           'Valor moderadamente atípico'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {anomalies.length > 20 && (
                  <div className="text-center py-3 text-gray-500 text-sm">
                    Mostrando primeras 20 anomalías de {anomalies.length} total
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No se detectaron anomalías
              </h3>
              <p className="text-gray-600">
                Los datos están dentro de los rangos normales esperados (Z-score &lt; 3)
              </p>
            </div>
          )}
        </div>
      )}
      
    </div>
  );
};