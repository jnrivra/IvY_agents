import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity } from 'lucide-react';
import { SensorData, Targets } from '../types/data';
import { ISLAND_NAMES, PARAMETER_NAMES, UNITS } from '../utils/constants';
import { analyzeWeeklyData } from '../utils/dataProcessor';

interface EvolutionChartProps {
  data: SensorData[];
  dynamicTargets: Targets;
}

export const EvolutionChart: React.FC<EvolutionChartProps> = ({
  data,
  dynamicTargets
}) => {
  const [selectedIsland, setSelectedIsland] = useState<string>('i1');
  const [startWeek, setStartWeek] = useState<number>(15);
  const [endWeek, setEndWeek] = useState<number>(20);
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');

  // Calcular evolución de datos fuera de rango
  const evolutionData = useMemo(() => {
    const results = [];
    
    for (let week = startWeek; week <= endWeek; week++) {
      const weeklyAnalysis = analyzeWeeklyData(data, week, selectedYear, dynamicTargets);
      
      if (weeklyAnalysis && weeklyAnalysis.islands[selectedIsland]) {
        const islandData = weeklyAnalysis.islands[selectedIsland];
        
        results.push({
          week: `S${week}`,
          weekNumber: week,
          temperature: islandData.temperature.outOfRangePercentage,
          humidity: islandData.humidity.outOfRangePercentage,
          vpd: islandData.vpd.outOfRangePercentage,
          co2: islandData.co2?.outOfRangePercentage || 0,
          // También incluir horas para tooltips
          temperatureHours: islandData.temperature.outOfRangeHours,
          humidityHours: islandData.humidity.outOfRangeHours,
          vpdHours: islandData.vpd.outOfRangeHours,
          co2Hours: islandData.co2?.outOfRangeHours || 0,
          // Promedios para referencia
          tempAvg: islandData.temperature.avg,
          humidityAvg: islandData.humidity.avg,
          vpdAvg: islandData.vpd.avg,
          co2Avg: islandData.co2?.avg || 0
        });
      }
    }
    
    return results;
  }, [data, selectedIsland, startWeek, endWeek, selectedYear, dynamicTargets]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 mb-2">{label} - {ISLAND_NAMES[selectedIsland as keyof typeof ISLAND_NAMES]}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="space-y-1 text-sm">
              <p style={{ color: entry.color }}>
                <span className="font-medium">{PARAMETER_NAMES[entry.dataKey as keyof typeof PARAMETER_NAMES]}:</span>
              </p>
              <p className="ml-2">
                Fuera de rango: <span className="font-medium">{entry.value}%</span>
              </p>
              <p className="ml-2">
                Horas: <span className="font-medium">{data[`${entry.dataKey}Hours`]}h</span>
              </p>
              <p className="ml-2">
                Promedio: <span className="font-medium">
                  {data[`${entry.dataKey === 'temperature' ? 'temp' : entry.dataKey}Avg`]}
                  {UNITS[entry.dataKey as keyof typeof UNITS]}
                </span>
              </p>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const parameters = useMemo(() => {
    const params = ['temperature', 'humidity', 'vpd'];
    if (selectedIsland === 'i1' || selectedIsland === 'i2') {
      params.push('co2');
    }
    return params;
  }, [selectedIsland]);

  const colors = {
    temperature: '#ef4444',
    humidity: '#3b82f6', 
    vpd: '#10b981',
    co2: '#f59e0b'
  };

  // Calcular estadísticas del período
  const periodStats = useMemo(() => {
    if (evolutionData.length === 0) return null;
    
    const stats: any = {};
    parameters.forEach(param => {
      const values = evolutionData.map(d => d[param as keyof typeof d] as number);
      stats[param] = {
        avg: Math.round((values.reduce((sum, val) => sum + val, 0) / values.length) * 100) / 100,
        max: Math.max(...values),
        min: Math.min(...values),
        trend: values[values.length - 1] - values[0] // Cambio del inicio al final
      };
    });
    
    return stats;
  }, [evolutionData, parameters]);

  return (
    <div className="space-y-6">
      {/* Controles */}
      <div className="card-gradient">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">
            Configuración de Evolución Temporal
          </h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Isla
            </label>
            <select
              value={selectedIsland}
              onChange={(e) => setSelectedIsland(e.target.value)}
              className="select-field"
            >
              {Object.entries(ISLAND_NAMES).map(([key, name]) => (
                <option key={key} value={key}>{name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Año
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="select-field"
            >
              <option value={2024}>2024</option>
              <option value={2025}>2025</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Semana Inicial
            </label>
            <select
              value={startWeek}
              onChange={(e) => setStartWeek(Number(e.target.value))}
              className="select-field"
            >
              {Array.from({ length: 53 }, (_, i) => i + 1).map(week => (
                <option key={week} value={week}>Semana {week}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Semana Final
            </label>
            <select
              value={endWeek}
              onChange={(e) => setEndWeek(Number(e.target.value))}
              className="select-field"
            >
              {Array.from({ length: 53 }, (_, i) => i + 1)
                .filter(week => week >= startWeek)
                .map(week => (
                <option key={week} value={week}>Semana {week}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Gráfico
            </label>
            <select
              value={chartType}
              onChange={(e) => setChartType(e.target.value as 'line' | 'bar')}
              className="select-field"
            >
              <option value="line">Líneas</option>
              <option value="bar">Barras</option>
            </select>
          </div>

          <div className="flex items-end">
            <div className="text-sm text-gray-600">
              <p><strong>Período:</strong> {endWeek - startWeek + 1} semanas</p>
              <p><strong>Cultivo:</strong> {selectedIsland.startsWith('i5') || selectedIsland.startsWith('i6') ? 'Albahaca' : 'Lechuga'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Estadísticas del período */}
      {periodStats && (
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-6">
            📊 Estadísticas del Período
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {parameters.map(param => {
              const stats = periodStats[param];
              const trendIcon = stats.trend > 0 ? '↗️' : stats.trend < 0 ? '↘️' : '➡️';
              const trendColor = stats.trend > 0 ? 'text-red-600' : stats.trend < 0 ? 'text-green-600' : 'text-gray-600';
              
              return (
                <div key={param} className="stat-card group">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900">
                      {PARAMETER_NAMES[param as keyof typeof PARAMETER_NAMES]}
                    </h4>
                    <div className="text-2xl">{trendIcon}</div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Promedio:</span>
                      <span className="font-bold text-blue-600">{stats.avg}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Máximo:</span>
                      <span className="font-bold text-red-500">{stats.max}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Mínimo:</span>
                      <span className="font-bold text-green-500">{stats.min}%</span>
                    </div>
                    <div className={`flex justify-between ${trendColor}`}>
                      <span>Tendencia:</span>
                      <span className="font-bold">{Math.abs(stats.trend).toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Gráfico principal */}
      {evolutionData.length > 0 ? (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Evolución de Tiempo Fuera de Rango - {ISLAND_NAMES[selectedIsland as keyof typeof ISLAND_NAMES]}
          </h3>
          
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'line' ? (
                <LineChart data={evolutionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis 
                    label={{ 
                      value: 'Tiempo fuera de rango (%)', 
                      angle: -90, 
                      position: 'insideLeft',
                      style: { textAnchor: 'middle' }
                    }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  
                  {parameters.map(param => (
                    <Line
                      key={param}
                      type="monotone"
                      dataKey={param}
                      stroke={colors[param as keyof typeof colors]}
                      strokeWidth={2}
                      dot={{ strokeWidth: 2, r: 4 }}
                      name={PARAMETER_NAMES[param as keyof typeof PARAMETER_NAMES]}
                    />
                  ))}
                </LineChart>
              ) : (
                <BarChart data={evolutionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis 
                    label={{ 
                      value: 'Tiempo fuera de rango (%)', 
                      angle: -90, 
                      position: 'insideLeft',
                      style: { textAnchor: 'middle' }
                    }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  
                  {parameters.map(param => (
                    <Bar
                      key={param}
                      dataKey={param}
                      fill={colors[param as keyof typeof colors]}
                      name={PARAMETER_NAMES[param as keyof typeof PARAMETER_NAMES]}
                    />
                  ))}
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="card text-center py-12">
          <p className="text-gray-500">
            No hay datos disponibles para el período seleccionado
          </p>
        </div>
      )}

      {/* Gráficos individuales por parámetro */}
      {evolutionData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {parameters.map(param => (
            <div key={param} className="card">
              <h4 className="text-md font-semibold text-gray-900 mb-4">
                {PARAMETER_NAMES[param as keyof typeof PARAMETER_NAMES]} - Detalle
              </h4>
              
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={evolutionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis 
                      label={{ 
                        value: '% Fuera de rango', 
                        angle: -90, 
                        position: 'insideLeft',
                        style: { textAnchor: 'middle' }
                      }}
                    />
                    <Tooltip 
                      formatter={(value: any) => [`${value}%`, 'Fuera de rango']}
                      labelFormatter={(label) => `${label} - ${ISLAND_NAMES[selectedIsland as keyof typeof ISLAND_NAMES]}`}
                    />
                    
                    <Line
                      type="monotone"
                      dataKey={param}
                      stroke={colors[param as keyof typeof colors]}
                      strokeWidth={3}
                      dot={{ strokeWidth: 2, r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};