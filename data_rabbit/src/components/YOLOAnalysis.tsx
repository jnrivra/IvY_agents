import React, { useState, useMemo } from 'react';
import { Zap, TrendingDown, AlertTriangle, Target, Clock, Flame, Snowflake, Brain, Lightbulb } from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { SensorData, Targets, IslandCropMapping, CropTargets } from '../types/data';
import { analyzeWeeklyData } from '../utils/dataProcessor';
import { ISLAND_NAMES, PARAMETER_NAMES } from '../utils/constants';

interface YOLOAnalysisProps {
  data: SensorData[];
  dynamicTargets: Targets;
  islandCropMapping: IslandCropMapping;
  cropTargets: CropTargets;
}

interface OutOfRangeIncident {
  island: string;
  parameter: string;
  timestamp: Date;
  value: number;
  targetMin: number;
  targetMax: number;
  severity: 'mild' | 'moderate' | 'severe' | 'critical';
  duration: number; // minutes
  trend: 'rising' | 'falling' | 'stable';
  impact: number; // 0-100
}

interface ActionableInsight {
  type: 'pattern' | 'suggestion' | 'warning' | 'opportunity';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  actionItems: string[];
  expectedImpact: string;
  timeToImplement: string;
  icon: React.ReactNode;
}

export const YOLOAnalysis: React.FC<YOLOAnalysisProps> = ({
  data,
  dynamicTargets,
  islandCropMapping,
  cropTargets
}) => {
  const [selectedWeek, setSelectedWeek] = useState<number>(15);
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'day' | 'night'>('all');
  const [viewMode, setViewMode] = useState<'heatmap' | 'timeline' | 'insights' | 'radar'>('heatmap');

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

  // Analizar incidentes fuera de rango
  const outOfRangeIncidents = useMemo(() => {
    const incidents: OutOfRangeIncident[] = [];
    const weekData = data.filter(d => d.week === selectedWeek && d.year === selectedYear);
    
    const islands = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'];
    const parameters = ['temperature', 'humidity', 'vpd'];
    
    islands.forEach(island => {
      parameters.forEach(parameter => {
        const targets = dynamicTargets.islands[island];
        
        weekData.forEach((record, index) => {
          const value = parameter === 'temperature' ? record.temperature[island as keyof typeof record.temperature] :
                       parameter === 'humidity' ? record.humidity[island as keyof typeof record.humidity] :
                       record.vpd[island as keyof typeof record.vpd];
          
          // Determinar rango objetivo basado en período
          let targetRange;
          const isDayTime = record.timestamp.getHours() >= 6 && record.timestamp.getHours() < 22;
          
          if (parameter === 'vpd' && 'min' in targets.vpd) {
            targetRange = targets.vpd;
          } else if (parameter === 'vpd') {
            targetRange = isDayTime ? (targets.vpd as any).day : (targets.vpd as any).night;
          } else {
            const paramTargets = targets[parameter as keyof typeof targets] as any;
            targetRange = isDayTime ? paramTargets.day : paramTargets.night;
          }
          
          if (value < targetRange.min || value > targetRange.max) {
            // Calcular severidad
            const deviation = Math.max(
              (targetRange.min - value) / targetRange.min,
              (value - targetRange.max) / targetRange.max
            );
            
            let severity: OutOfRangeIncident['severity'] = 'mild';
            if (deviation > 0.3) severity = 'critical';
            else if (deviation > 0.2) severity = 'severe';
            else if (deviation > 0.1) severity = 'moderate';
            
            // Calcular tendencia (comparar con registros anteriores)
            let trend: OutOfRangeIncident['trend'] = 'stable';
            if (index > 2) {
              const prevRecord = weekData[index - 1];
              const prevValue = parameter === 'temperature' ? prevRecord.temperature[island as keyof typeof prevRecord.temperature] :
                               parameter === 'humidity' ? prevRecord.humidity[island as keyof typeof prevRecord.humidity] :
                               prevRecord.vpd[island as keyof typeof prevRecord.vpd];
              
              if (value > prevValue * 1.02) trend = 'rising';
              else if (value < prevValue * 0.98) trend = 'falling';
            }
            
            incidents.push({
              island,
              parameter,
              timestamp: record.timestamp,
              value,
              targetMin: targetRange.min,
              targetMax: targetRange.max,
              severity,
              duration: 5, // Cada registro = 5 minutos
              trend,
              impact: deviation * 100
            });
          }
        });
      });
    });
    
    return incidents;
  }, [data, selectedWeek, selectedYear, dynamicTargets]);

  // Generar insights accionables
  const actionableInsights = useMemo((): ActionableInsight[] => {
    const insights: ActionableInsight[] = [];
    
    // Análisis por isla
    const islandStats = outOfRangeIncidents.reduce((acc, incident) => {
      if (!acc[incident.island]) {
        acc[incident.island] = { count: 0, severity: 0, parameters: new Set() };
      }
      acc[incident.island].count++;
      acc[incident.island].severity += incident.impact;
      acc[incident.island].parameters.add(incident.parameter);
      return acc;
    }, {} as Record<string, { count: number; severity: number; parameters: Set<string> }>);
    
    // Identificar isla más problemática
    const worstIsland = Object.entries(islandStats)
      .sort(([,a], [,b]) => b.severity - a.severity)[0];
    
    if (worstIsland) {
      const crop = islandCropMapping[worstIsland[0] as keyof IslandCropMapping];
      insights.push({
        type: 'warning',
        title: `🚨 Isla ${worstIsland[0].toUpperCase()} Necesita Atención Urgente`,
        description: `La ${ISLAND_NAMES[worstIsland[0] as keyof typeof ISLAND_NAMES]} (${crop}) tiene ${worstIsland[1].count} incidentes con severidad promedio de ${(worstIsland[1].severity / worstIsland[1].count).toFixed(1)}%`,
        priority: worstIsland[1].severity > 50 ? 'critical' : 'high',
        actionItems: [
          'Revisar sensores de la isla inmediatamente',
          'Verificar sistema de ventilación y calefacción',
          'Ajustar configuración de iluminación',
          `Aplicar targets específicos para ${crop}`
        ],
        expectedImpact: `Reducción del ${Math.round(worstIsland[1].severity / 10)}% en problemas`,
        timeToImplement: '30 minutos',
        icon: <AlertTriangle className="h-5 w-5 text-red-500" />
      });
    }
    
    // Análisis de patrones temporales
    const hourlyIncidents = outOfRangeIncidents.reduce((acc, incident) => {
      const hour = incident.timestamp.getHours();
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);
    
    const peakHour = Object.entries(hourlyIncidents)
      .sort(([,a], [,b]) => b - a)[0];
    
    if (peakHour && parseInt(peakHour[0]) !== undefined) {
      const hour = parseInt(peakHour[0]);
      const timeDescription = hour >= 6 && hour < 12 ? 'mañana' :
                             hour >= 12 && hour < 18 ? 'tarde' :
                             hour >= 18 && hour < 22 ? 'noche temprana' : 'madrugada';
      
      insights.push({
        type: 'pattern',
        title: `⏰ Patrón Crítico: Problemas Pico a las ${hour}:00`,
        description: `El ${Math.round((Number(peakHour[1]) / outOfRangeIncidents.length) * 100)}% de incidentes ocurren durante la ${timeDescription}`,
        priority: 'high',
        actionItems: [
          `Programar revisión automática a las ${hour - 1}:00`,
          `Ajustar sistema de control para horario ${timeDescription}`,
          'Implementar alertas preventivas 30 min antes',
          'Revisar correlación con ciclos de luz'
        ],
        expectedImpact: 'Prevención del 60% de incidentes recurrentes',
        timeToImplement: '2 horas',
        icon: <Clock className="h-5 w-5 text-blue-500" />
      });
    }
    
    // Análisis de parámetros
    const paramStats = outOfRangeIncidents.reduce((acc, incident) => {
      if (!acc[incident.parameter]) {
        acc[incident.parameter] = { count: 0, trends: { rising: 0, falling: 0, stable: 0 } };
      }
      acc[incident.parameter].count++;
      acc[incident.parameter].trends[incident.trend]++;
      return acc;
    }, {} as Record<string, { count: number; trends: Record<string, number> }>);
    
    const worstParam = Object.entries(paramStats)
      .sort(([,a], [,b]) => b.count - a.count)[0];
    
    if (worstParam) {
      const param = worstParam[0];
      const stats = worstParam[1];
      const dominantTrend = Object.entries(stats.trends)
        .sort(([,a], [,b]) => b - a)[0][0];
      
      const suggestions = {
        temperature: dominantTrend === 'rising' ? 
          ['Aumentar ventilación', 'Reducir potencia de luces', 'Verificar sistema de enfriamiento'] :
          ['Revisar aislamiento', 'Aumentar calefacción', 'Verificar entradas de aire frío'],
        humidity: dominantTrend === 'rising' ?
          ['Aumentar ventilación', 'Reducir riego foliar', 'Revisar drenaje'] :
          ['Aumentar humidificación', 'Reducir ventilación', 'Incrementar riego'],
        vpd: ['Balancear temperatura y humedad', 'Ajustar ciclos de ventilación', 'Optimizar riego']
      };
      
      insights.push({
        type: 'suggestion',
        title: `🎯 Optimización de ${PARAMETER_NAMES[param as keyof typeof PARAMETER_NAMES]}`,
        description: `${stats.count} incidentes con tendencia ${dominantTrend === 'rising' ? 'al alza 📈' : dominantTrend === 'falling' ? 'a la baja 📉' : 'estable →'}`,
        priority: 'medium',
        actionItems: suggestions[param as keyof typeof suggestions] || ['Revisar parámetro'],
        expectedImpact: `Mejora del ${Math.round(40 + (stats.count / outOfRangeIncidents.length) * 60)}% en ${param}`,
        timeToImplement: '1 hora',
        icon: dominantTrend === 'rising' ? <Flame className="h-5 w-5 text-orange-500" /> :
              dominantTrend === 'falling' ? <Snowflake className="h-5 w-5 text-blue-400" /> :
              <Target className="h-5 w-5 text-green-500" />
      });
    }
    
    // Oportunidad de mejora general
    if (outOfRangeIncidents.length > 0) {
      insights.push({
        type: 'opportunity',
        title: '🚀 Oportunidad de Automatización',
        description: `Con ${outOfRangeIncidents.length} incidentes detectados, implementar control predictivo puede transformar la operación`,
        priority: 'medium',
        actionItems: [
          'Instalar sensores adicionales en puntos críticos',
          'Implementar sistema de control predictivo ML',
          'Configurar alertas automáticas personalizadas',
          'Crear dashboard de monitoreo en tiempo real'
        ],
        expectedImpact: `Reducción del 70-85% en incidentes fuera de rango`,
        timeToImplement: '1 semana',
        icon: <Brain className="h-5 w-5 text-purple-500" />
      });
    }
    
    return insights;
  }, [outOfRangeIncidents, islandCropMapping]);

  // Datos para el mapa de calor
  const heatmapData = useMemo(() => {
    const islands = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'];
    const parameters = ['temperature', 'humidity', 'vpd'];
    
    return islands.map(island => {
      const islandIncidents = outOfRangeIncidents.filter(inc => inc.island === island);
      const paramData = parameters.reduce((acc, param) => {
        const paramIncidents = islandIncidents.filter(inc => inc.parameter === param);
        const severity = paramIncidents.length > 0 ? 
          paramIncidents.reduce((sum, inc) => sum + inc.impact, 0) / paramIncidents.length : 0;
        acc[param] = severity;
        return acc;
      }, {} as Record<string, number>);
      
      return {
        island: ISLAND_NAMES[island as keyof typeof ISLAND_NAMES],
        crop: islandCropMapping[island as keyof IslandCropMapping],
        temperature: paramData.temperature || 0,
        humidity: paramData.humidity || 0,
        vpd: paramData.vpd || 0,
        total: Object.values(paramData).reduce((sum, val) => sum + val, 0) / 3
      };
    });
  }, [outOfRangeIncidents, islandCropMapping]);

  // Datos para timeline
  const timelineData = useMemo(() => {
    const hourly = Array.from({length: 24}, (_, hour) => {
      const incidents = outOfRangeIncidents.filter(inc => inc.timestamp.getHours() === hour);
      return {
        hour,
        time: `${hour.toString().padStart(2, '0')}:00`,
        incidents: incidents.length,
        severity: incidents.length > 0 ? incidents.reduce((sum, inc) => sum + inc.impact, 0) / incidents.length : 0,
        critical: incidents.filter(inc => inc.severity === 'critical').length,
        severe: incidents.filter(inc => inc.severity === 'severe').length,
        moderate: incidents.filter(inc => inc.severity === 'moderate').length,
        mild: incidents.filter(inc => inc.severity === 'mild').length
      };
    });
    return hourly;
  }, [outOfRangeIncidents]);

  // Datos para radar
  const radarData = useMemo(() => {
    const islands = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'];
    return islands.map(island => {
      const analysis = analyzeWeeklyData(data, selectedWeek, selectedYear, dynamicTargets);
      if (!analysis?.islands[island]) return null;
      
      const islandData = analysis.islands[island];
      return {
        island: ISLAND_NAMES[island as keyof typeof ISLAND_NAMES],
        crop: islandCropMapping[island as keyof IslandCropMapping],
        temperature: 100 - (islandData.temperature?.outOfRangePercentage || 0),
        humidity: 100 - (islandData.humidity?.outOfRangePercentage || 0),
        vpd: 100 - (islandData.vpd?.outOfRangePercentage || 0),
        overall: ((100 - (islandData.temperature?.outOfRangePercentage || 0)) + 
                 (100 - (islandData.humidity?.outOfRangePercentage || 0)) + 
                 (100 - (islandData.vpd?.outOfRangePercentage || 0))) / 3
      };
    }).filter(Boolean);
  }, [data, selectedWeek, selectedYear, dynamicTargets, selectedPeriod, islandCropMapping]);

  const getHeatmapColor = (value: number) => {
    if (value < 10) return 'bg-green-100 text-green-800';
    if (value < 25) return 'bg-yellow-100 text-yellow-800';
    if (value < 50) return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'border-red-500 bg-red-50';
      case 'high': return 'border-orange-500 bg-orange-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      default: return 'border-blue-500 bg-blue-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-gradient">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl shadow-lg">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">YOLO - You Only Live Once</h3>
            <p className="text-sm text-gray-600">Análisis creativo e insights accionables para optimizar tu cultivo 🚀</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Semana</label>
            <select
              value={`${selectedWeek}-${selectedYear}`}
              onChange={(e) => {
                const [week, year] = e.target.value.split('-').map(Number);
                setSelectedWeek(week);
                setSelectedYear(year);
              }}
              className="select-field"
            >
              {availableWeeks.map(({week, year}) => (
                <option key={`${week}-${year}`} value={`${week}-${year}`}>
                  S{week} - {year}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Período</label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as 'all' | 'day' | 'night')}
              className="select-field"
            >
              <option value="all">🌅🌙 Todo el día</option>
              <option value="day">☀️ Solo día</option>
              <option value="night">🌙 Solo noche</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Vista</label>
            <select
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value as any)}
              className="select-field"
            >
              <option value="heatmap">🔥 Mapa de Calor</option>
              <option value="timeline">⏰ Línea de Tiempo</option>
              <option value="insights">🧠 Insights</option>
              <option value="radar">📡 Radar</option>
            </select>
          </div>
          
          <div className="flex items-end">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{outOfRangeIncidents.length}</div>
              <div className="text-xs text-gray-600">Incidentes OKR</div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-red-50 rounded-lg p-3 border border-red-200">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <span className="text-sm font-medium text-red-800">Críticos</span>
            </div>
            <div className="text-2xl font-bold text-red-900">
              {outOfRangeIncidents.filter(inc => inc.severity === 'critical').length}
            </div>
          </div>
          
          <div className="bg-orange-50 rounded-lg p-3 border border-orange-200">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="h-4 w-4 text-orange-600" />
              <span className="text-sm font-medium text-orange-800">Severos</span>
            </div>
            <div className="text-2xl font-bold text-orange-900">
              {outOfRangeIncidents.filter(inc => inc.severity === 'severe').length}
            </div>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">Insights</span>
            </div>
            <div className="text-2xl font-bold text-blue-900">
              {actionableInsights.length}
            </div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-3 border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-800">Eficiencia</span>
            </div>
            <div className="text-2xl font-bold text-green-900">
              {Math.round(100 - (outOfRangeIncidents.length / (data.filter(d => d.week === selectedWeek && d.year === selectedYear).length || 1)) * 100)}%
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {viewMode === 'heatmap' && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            🔥 Mapa de Calor de Problemas por Isla
          </h3>
          
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Isla</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">Cultivo</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">🌡️ Temp</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">💧 Humedad</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">🌪️ VPD</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">📊 Promedio</th>
                </tr>
              </thead>
              <tbody>
                {heatmapData.map((island, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-3 px-4 font-medium text-gray-900">{island.island}</td>
                    <td className="text-center py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {island.crop === 'lechuga' ? '🥬' : '🌿'} {island.crop}
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getHeatmapColor(island.temperature)}`}>
                        {island.temperature.toFixed(1)}%
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getHeatmapColor(island.humidity)}`}>
                        {island.humidity.toFixed(1)}%
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getHeatmapColor(island.vpd)}`}>
                        {island.vpd.toFixed(1)}%
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getHeatmapColor(island.total)}`}>
                        {island.total.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {viewMode === 'timeline' && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            ⏰ Timeline de Incidentes por Hora
          </h3>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [value, name === 'incidents' ? 'Incidentes' : 'Severidad']}
                  labelFormatter={(label) => `Hora: ${label}`}
                />
                <Bar dataKey="incidents" fill="#EF4444" name="incidents" />
                <Bar dataKey="severity" fill="#F97316" name="severity" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-sm text-gray-600">Pico de Problemas</div>
              <div className="text-lg font-bold text-red-600">
                {timelineData.reduce((max, curr) => curr.incidents > max.incidents ? curr : max).time}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600">Hora Más Tranquila</div>
              <div className="text-lg font-bold text-green-600">
                {timelineData.reduce((min, curr) => curr.incidents < min.incidents ? curr : min).time}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600">Promedio/Hora</div>
              <div className="text-lg font-bold text-blue-600">
                {(outOfRangeIncidents.length / 24).toFixed(1)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600">Horas Sin Problemas</div>
              <div className="text-lg font-bold text-purple-600">
                {timelineData.filter(h => h.incidents === 0).length}
              </div>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'insights' && (
        <div className="space-y-4">
          {actionableInsights.map((insight, index) => (
            <div key={index} className={`card border-l-4 ${getPriorityColor(insight.priority)}`}>
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-white">
                  {insight.icon}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-lg font-semibold text-gray-900">{insight.title}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      insight.priority === 'critical' ? 'bg-red-100 text-red-800' :
                      insight.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                      insight.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {insight.priority.toUpperCase()}
                    </span>
                  </div>
                  
                  <p className="text-gray-700 mb-4">{insight.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">🎯 Acciones Recomendadas</h5>
                      <ul className="text-sm text-gray-700 space-y-1">
                        {insight.actionItems.map((action, actionIndex) => (
                          <li key={actionIndex} className="flex items-start gap-2">
                            <span className="text-green-500 mt-0.5">•</span>
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">📈 Impacto Esperado</h5>
                      <p className="text-sm text-green-700 font-medium">{insight.expectedImpact}</p>
                    </div>
                    
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">⏱️ Tiempo de Implementación</h5>
                      <p className="text-sm text-blue-700 font-medium">{insight.timeToImplement}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button className="btn-primary text-sm">
                      ✅ Marcar como Completado
                    </button>
                    <button className="btn-secondary text-sm">
                      📝 Agregar Nota
                    </button>
                    <button className="btn-secondary text-sm">
                      ⏰ Programar Recordatorio
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {actionableInsights.length === 0 && (
            <div className="card text-center py-12">
              <Target className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                ¡Excelente Trabajo! 🎉
              </h3>
              <p className="text-gray-600">
                No se detectaron problemas significativos en esta semana. Tu cultivo está funcionando perfectamente.
              </p>
            </div>
          )}
        </div>
      )}

      {viewMode === 'radar' && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            📡 Radar de Rendimiento por Isla
          </h3>
          
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="island" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar
                  name="Temperatura"
                  dataKey="temperature"
                  stroke="#EF4444"
                  fill="#EF4444"
                  fillOpacity={0.3}
                />
                <Radar
                  name="Humedad"
                  dataKey="humidity"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.3}
                />
                <Radar
                  name="VPD"
                  dataKey="vpd"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.3}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm text-gray-700">Temperatura (% en rango)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-700">Humedad (% en rango)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm text-gray-700">VPD (% en rango)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};