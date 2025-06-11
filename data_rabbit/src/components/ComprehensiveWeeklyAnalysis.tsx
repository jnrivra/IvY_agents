import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { WeeklyAnalysis } from '../types/data';
import { ISLAND_NAMES, PARAMETER_NAMES, UNITS } from '../utils/constants';
import { Thermometer, Droplets, Wind, Zap } from 'lucide-react';
import { LightHoursChart } from './LightHoursChart';

interface ComprehensiveWeeklyAnalysisProps {
  analysis: WeeklyAnalysis;
  islandCropMapping: any;
  cropTargets: any;
}

const getBiasTooltip = (targetBias: string, parameter: string): string => {
  switch (targetBias) {
    case '🔥': return 'Muy caliente - reducir temperatura';
    case '❄️': return 'Muy frío - aumentar temperatura';
    case '💧': return 'Muy húmedo - reducir humedad';
    case '☀️': return 'Muy seco - aumentar humedad';
    case '📈': return parameter === 'vpd' ? 'VPD muy alto - reducir' : 'CO2 muy alto - reducir';
    case '📉': return parameter === 'vpd' ? 'VPD muy bajo - aumentar' : 'CO2 muy bajo - aumentar';
    case '📊': return 'Promedio estadístico';
    case '✅': return 'En rango óptimo';
    default: return 'En rango objetivo';
  }
};

const getCropIcon = (islandKey: string, islandCropMapping: any): string => {
  if (islandKey === 'average') return '';
  
  const cropType = islandCropMapping[islandKey];
  if (cropType === 'lechuga') {
    return '🥬'; // Lettuce icon
  } else if (cropType === 'albahaca') {
    return '🌿'; // Basil icon
  }
  return ''; // No icon for average or other cases
};

export const ComprehensiveWeeklyAnalysis: React.FC<ComprehensiveWeeklyAnalysisProps> = ({
  analysis,
  islandCropMapping,
  cropTargets
}) => {
  const parameters: Array<'temperature' | 'humidity' | 'vpd' | 'co2'> = ['temperature', 'humidity', 'vpd', 'co2'];
  
  const getParameterIcon = (parameter: string) => {
    switch (parameter) {
      case 'temperature': return <Thermometer className="h-5 w-5" />;
      case 'humidity': return <Droplets className="h-5 w-5" />;
      case 'vpd': return <Wind className="h-5 w-5" />;
      case 'co2': return <Zap className="h-5 w-5" />;
      default: return null;
    }
  };

  const getParameterColor = (parameter: string) => {
    switch (parameter) {
      case 'temperature': return 'from-red-500 to-orange-600';
      case 'humidity': return 'from-blue-500 to-cyan-600';
      case 'vpd': return 'from-green-500 to-emerald-600';
      case 'co2': return 'from-purple-500 to-violet-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getBarColor = (parameter: string) => {
    switch (parameter) {
      case 'temperature': return '#f97316';
      case 'humidity': return '#06b6d4';
      case 'vpd': return '#10b981';
      case 'co2': return '#8b5cf6';
      default: return '#6b7280';
    }
  };


  const createChartData = (parameter: 'temperature' | 'humidity' | 'vpd' | 'co2', metric: 'avg' | 'outOfRangePercentage') => {
    // Handle CO2 specially since it's the same for all islands
    if (parameter === 'co2') {
      const firstIslandWithCO2 = Object.entries(analysis.islands).find(([_, data]) => data.co2)?.[1];
      if (!firstIslandWithCO2?.co2) return [];
      
      return [{
        island: 'Todas las Islas',
        value: firstIslandWithCO2.co2[metric],
        fullData: firstIslandWithCO2.co2,
        islandKey: 'all',
        isAverage: false
      }];
    }

    const islandData = Object.entries(analysis.islands).map(([island, data]) => {
      const paramData = data[parameter];
      if (!paramData) return null;

      return {
        island: ISLAND_NAMES[island as keyof typeof ISLAND_NAMES],
        value: paramData[metric],
        fullData: paramData,
        islandKey: island,
        isAverage: false
      };
    }).filter(Boolean);

    // Calculate average of all islands
    if (islandData.length > 0) {
      const averageValue = islandData.reduce((sum, item) => sum + (item?.value || 0), 0) / islandData.length;
      
      // Calculate average metrics for full data
      const allIslandData = Object.values(analysis.islands)
        .map(data => data[parameter])
        .filter(Boolean);
      
      let averageFullData = null;
      if (allIslandData.length > 0) {
        const allValues = {
          avg: allIslandData.reduce((sum, data) => sum + data.avg, 0) / allIslandData.length,
          min: Math.min(...allIslandData.map(data => data.min)),
          max: Math.max(...allIslandData.map(data => data.max)),
          outOfRangeHours: allIslandData.reduce((sum, data) => sum + data.outOfRangeHours, 0) / allIslandData.length,
          outOfRangePercentage: allIslandData.reduce((sum, data) => sum + data.outOfRangePercentage, 0) / allIslandData.length,
          stdDev: allIslandData.reduce((sum, data) => sum + (data.stdDev || 0), 0) / allIslandData.length,
          coefficientOfVariation: allIslandData.reduce((sum, data) => sum + (data.coefficientOfVariation || 0), 0) / allIslandData.length,
          trend: '→ Promedio',
          targetBias: '📊',
          stability: 'moderate' as const
        };
        averageFullData = allValues;
      }

      // Add average as first item
      return [{
        island: 'Promedio',
        value: Math.round(averageValue * 100) / 100,
        fullData: averageFullData,
        islandKey: 'average',
        isAverage: true
      }, ...islandData];
    }

    return islandData;
  };

  const CustomTooltip = ({ active, payload, label, parameter }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload.fullData;
      
      
      const getStabilityColor = (stability: string) => {
        switch (stability) {
          case 'stable': return 'text-green-600';
          case 'moderate': return 'text-yellow-600';
          case 'variable': return 'text-red-600';
          default: return 'text-gray-600';
        }
      };
      
      const getStabilityText = (stability: string) => {
        switch (stability) {
          case 'stable': return 'Estable';
          case 'moderate': return 'Moderado';
          case 'variable': return 'Variable';
          default: return 'Desconocido';
        }
      };
      
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          <div className="space-y-1 text-sm">
            <p>Promedio: {data.avg.toFixed(1)}{UNITS[parameter as keyof typeof UNITS]}</p>
            <p>Mínimo: {data.min.toFixed(1)}{UNITS[parameter as keyof typeof UNITS]}</p>
            <p>Máximo: {data.max.toFixed(1)}{UNITS[parameter as keyof typeof UNITS]}</p>
            <div className="border-t border-gray-200 pt-1 mt-2">
              <p>📊 Desv. Estándar: ±{data.stdDev?.toFixed(2)}{UNITS[parameter as keyof typeof UNITS]}</p>
              <p className={getStabilityColor(data.stability)}>
                🎯 Estabilidad: {getStabilityText(data.stability)} ({data.coefficientOfVariation?.toFixed(1)}%)
              </p>
              <p>Tendencia: {data.trend || '→ 0%'}</p>
              <p>🎯 Sesgo: {data.targetBias || '✅'} {(() => {
                switch (data.targetBias) {
                  case '🔥': return 'Muy caliente';
                  case '❄️': return 'Muy frío';
                  case '💧': return 'Muy húmedo';
                  case '☀️': return 'Muy seco';
                  case '📈': return parameter === 'vpd' ? 'VPD muy alto' : 'CO2 muy alto';
                  case '📉': return parameter === 'vpd' ? 'VPD muy bajo' : 'CO2 muy bajo';
                  case '📊': return 'Promedio estadístico';
                  case '✅': return 'En rango óptimo';
                  default: return 'En target';
                }
              })()}</p>
            </div>
            <div className="border-t border-gray-200 pt-1 mt-2">
              <p>Fuera de rango: {data.outOfRangePercentage.toFixed(1)}%</p>
              <p>Horas fuera: {data.outOfRangeHours}h</p>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const ParameterChart = ({ parameter, metric, title }: { 
    parameter: 'temperature' | 'humidity' | 'vpd' | 'co2'; 
    metric: 'avg' | 'outOfRangePercentage';
    title: string;
  }) => {
    const chartData = createChartData(parameter, metric);
    
    if (chartData.length === 0) {
      return (
        <div className="h-64 flex items-center justify-center text-gray-500">
          No hay datos disponibles para {PARAMETER_NAMES[parameter]}
        </div>
      );
    }

    return (
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="island" 
              tick={{ fontSize: 11 }}
              interval={0}
            />
            <YAxis 
              tick={{ fontSize: 11 }}
            />
            <Tooltip content={(props) => <CustomTooltip {...props} parameter={parameter} />} />
            <Bar 
              dataKey="value" 
              radius={[3, 3, 0, 0]}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry?.isAverage ? '#6366f1' : getBarColor(parameter)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {parameters.map((parameter) => {
        // Check if we have data for this parameter
        const hasData = parameter === 'co2' 
          ? Object.values(analysis.islands).some(island => island.co2)
          : Object.values(analysis.islands).some(island => island[parameter]);
        
        if (!hasData) return null;

        return (
          <div key={parameter} className="card">
            <div className="mb-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className={`p-3 bg-gradient-to-br ${getParameterColor(parameter)} rounded-lg text-white`}>
                  {getParameterIcon(parameter)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {PARAMETER_NAMES[parameter]}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Semana {analysis.week}/{analysis.year}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Promedios */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                  Valores Promedio ({UNITS[parameter]})
                </h4>
                <ParameterChart 
                  parameter={parameter} 
                  metric="avg" 
                  title={`Promedio ${PARAMETER_NAMES[parameter]}`}
                />
              </div>

              {/* Tiempo fuera de rango */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                  Tiempo Fuera de Rango (%)
                </h4>
                <ParameterChart 
                  parameter={parameter} 
                  metric="outOfRangePercentage" 
                  title="Tiempo fuera de rango"
                />
              </div>
            </div>

            {/* Tabla detallada */}
            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Isla</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-900">Cultivo</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-900">Promedio</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-900">Min/Max</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-900">Tendencia</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-900">Sesgo</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-900">% Fuera</th>
                  </tr>
                </thead>
                <tbody>
                  {parameter === 'co2' ? (
                    // Special handling for CO2
                    (() => {
                      const firstIslandWithCO2 = Object.entries(analysis.islands).find(([_, data]) => data.co2)?.[1];
                      if (!firstIslandWithCO2?.co2) return null;
                      
                      return (
                        <tr className="border-b border-gray-100">
                          <td className="py-3 px-4 font-medium text-gray-900">
                            Todas las Islas
                          </td>
                          <td className="text-center py-3 px-4 text-gray-500">
                            -
                          </td>
                          <td className="text-right py-3 px-4 text-gray-700">
                            {firstIslandWithCO2.co2.avg.toFixed(1)}{UNITS[parameter]}
                          </td>
                          <td className="text-right py-3 px-4 text-gray-700">
                            {firstIslandWithCO2.co2.min.toFixed(1)} / {firstIslandWithCO2.co2.max.toFixed(1)}
                          </td>
                          <td className="text-center py-3 px-4">
                            <div className="text-xs text-gray-600">
                              {firstIslandWithCO2.co2.trend || '→ 0%'}
                            </div>
                          </td>
                          <td className="text-center py-3 px-4">
                            <span className="text-lg" title={getBiasTooltip(firstIslandWithCO2.co2.targetBias || '→', parameter)}>
                              {firstIslandWithCO2.co2.targetBias || '→'}
                            </span>
                          </td>
                          <td className="text-right py-3 px-4">
                            <span className={`
                              px-2 py-1 rounded text-xs font-medium
                              ${firstIslandWithCO2.co2.outOfRangePercentage > 20 ? 'bg-red-100 text-red-800' :
                                firstIslandWithCO2.co2.outOfRangePercentage > 10 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'}
                            `}>
                              {firstIslandWithCO2.co2.outOfRangePercentage.toFixed(1)}%
                            </span>
                          </td>
                        </tr>
                      );
                    })()
                  ) : (
                    // Regular handling for other parameters
                    [
                      // Add average row first
                      (() => {
                        const allIslandData = Object.values(analysis.islands)
                          .map(data => data[parameter])
                          .filter(Boolean);
                        
                        if (allIslandData.length === 0) return null;
                        
                        const avgData = {
                          avg: allIslandData.reduce((sum, data) => sum + data.avg, 0) / allIslandData.length,
                          min: Math.min(...allIslandData.map(data => data.min)),
                          max: Math.max(...allIslandData.map(data => data.max)),
                          outOfRangePercentage: allIslandData.reduce((sum, data) => sum + data.outOfRangePercentage, 0) / allIslandData.length,
                          trend: '→ Promedio',
                          targetBias: '📊'
                        };
                        
                        return (
                          <tr key="average" className="border-b border-gray-200 bg-indigo-50">
                            <td className="py-3 px-4 font-bold text-indigo-900">
                              Promedio
                            </td>
                            <td className="text-center py-3 px-4 text-indigo-500">
                              📊
                            </td>
                            <td className="text-right py-3 px-4 font-semibold text-indigo-800">
                              {avgData.avg.toFixed(1)}{UNITS[parameter]}
                            </td>
                            <td className="text-right py-3 px-4 text-indigo-700">
                              {avgData.min.toFixed(1)} / {avgData.max.toFixed(1)}
                            </td>
                            <td className="text-center py-3 px-4">
                              <div className="text-xs text-indigo-600">
                                {avgData.trend}
                              </div>
                            </td>
                            <td className="text-center py-3 px-4">
                              <span className="text-lg" title="Promedio estadístico">
                                {avgData.targetBias}
                              </span>
                            </td>
                            <td className="text-right py-3 px-4">
                              <span className={`
                                px-2 py-1 rounded text-xs font-medium
                                ${avgData.outOfRangePercentage > 20 ? 'bg-red-100 text-red-800' :
                                  avgData.outOfRangePercentage > 10 ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-green-100 text-green-800'}
                              `}>
                                {avgData.outOfRangePercentage.toFixed(1)}%
                              </span>
                            </td>
                          </tr>
                        );
                      })(),
                      // Then add individual island rows
                      ...Object.entries(analysis.islands).map(([island, data]) => {
                        const paramData = data[parameter];
                        if (!paramData) return null;

                        return (
                          <tr key={island} className="border-b border-gray-100">
                            <td className="py-3 px-4 font-medium text-gray-900">
                              {ISLAND_NAMES[island as keyof typeof ISLAND_NAMES]}
                            </td>
                            <td className="text-center py-3 px-4">
                              <span className="text-lg" title={islandCropMapping[island] === 'lechuga' ? 'Lechuga' : islandCropMapping[island] === 'albahaca' ? 'Albahaca' : ''}>
                                {getCropIcon(island, islandCropMapping)}
                              </span>
                            </td>
                            <td className="text-right py-3 px-4 text-gray-700">
                              {paramData.avg.toFixed(1)}{UNITS[parameter]}
                            </td>
                            <td className="text-right py-3 px-4 text-gray-700">
                              {paramData.min.toFixed(1)} / {paramData.max.toFixed(1)}
                            </td>
                            <td className="text-center py-3 px-4">
                              <div className="text-xs text-gray-600">
                                {(paramData as any).trend || '→ 0%'}
                              </div>
                            </td>
                            <td className="text-center py-3 px-4">
                              <span className="text-lg" title={getBiasTooltip((paramData as any).targetBias || '→', parameter)}>
                                {(paramData as any).targetBias || '→'}
                              </span>
                            </td>
                            <td className="text-right py-3 px-4">
                              <span className={`
                                px-2 py-1 rounded text-xs font-medium
                                ${paramData.outOfRangePercentage > 20 ? 'bg-red-100 text-red-800' :
                                  paramData.outOfRangePercentage > 10 ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-green-100 text-green-800'}
                              `}>
                                {paramData.outOfRangePercentage.toFixed(1)}%
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    ].filter(Boolean)
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}

      {/* Análisis de horas de luz */}
      <div className="mt-8">
        <LightHoursChart analysis={analysis} />
      </div>
    </div>
  );
};