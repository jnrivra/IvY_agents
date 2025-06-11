import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity } from 'lucide-react';
import { SensorData, Targets } from '../types/data';
import { ISLAND_NAMES } from '../utils/constants';
import { analyzeWeeklyData } from '../utils/dataProcessor';

interface EvolutionChartProps {
  data: SensorData[];
  dynamicTargets: Targets;
  selectedPeriod: 'all' | 'day' | 'night';
  plantSchedule: {
    dayStart: number;
    dayEnd: number;
    nightStart: number;
    nightEnd: number;
  };
}

export const EvolutionChart: React.FC<EvolutionChartProps> = ({
  data,
  dynamicTargets,
  selectedPeriod,
  plantSchedule
}) => {
  const [selectedIslands, setSelectedIslands] = useState<Set<string>>(new Set(['i1']));
  const [showAverage, setShowAverage] = useState<boolean>(false);
  const [startWeek, setStartWeek] = useState<number>(15);
  const [endWeek, setEndWeek] = useState<number>(20);
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  
  // Estado para controlar visibilidad de líneas
  const [hiddenLines, setHiddenLines] = useState<Set<string>>(new Set());

  // Función para manejar clics en leyenda
  const handleLegendClick = (dataKey: string) => {
    setHiddenLines(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dataKey)) {
        newSet.delete(dataKey);
      } else {
        newSet.add(dataKey);
      }
      return newSet;
    });
  };

  // Resetear líneas ocultas cuando cambian las islas seleccionadas
  React.useEffect(() => {
    setHiddenLines(new Set());
  }, [selectedIslands]);

  // Get available weeks from data
  const availableWeeks = useMemo(() => {
    const weeks = new Set<number>();
    data.forEach(d => {
      if (d.year === selectedYear) {
        weeks.add(d.week);
      }
    });
    return Array.from(weeks).sort((a, b) => a - b);
  }, [data, selectedYear]);

  // Update start/end weeks when available weeks change
  React.useEffect(() => {
    if (availableWeeks.length > 0) {
      if (!availableWeeks.includes(startWeek)) {
        setStartWeek(Math.min(...availableWeeks));
      }
      if (!availableWeeks.includes(endWeek)) {
        setEndWeek(Math.max(...availableWeeks));
      }
    }
  }, [availableWeeks, startWeek, endWeek]);

  // Calcular evolución de datos fuera de rango para las islas seleccionadas
  const evolutionData = useMemo(() => {
    // Si no hay islas seleccionadas y tampoco promedio, no mostrar nada
    if (selectedIslands.size === 0 && !showAverage) return [];
    
    const results = [];
    
    for (let week = startWeek; week <= endWeek; week++) {
      const weeklyAnalysis = analyzeWeeklyData(data, week, selectedYear, dynamicTargets, plantSchedule, selectedPeriod);
      
      if (weeklyAnalysis) {
        const weekData: any = { week: `S${week}`, weekNumber: week };
        
        // Agregar datos de cada isla seleccionada (solo si hay islas seleccionadas)
        if (selectedIslands.size > 0) {
          Array.from(selectedIslands).forEach(island => {
            const iData = weeklyAnalysis.islands[island];
            if (iData) {
              // Datos principales para cada parámetro
              weekData[`${island}_temperature`] = iData.temperature.outOfRangePercentage;
              weekData[`${island}_humidity`] = iData.humidity.outOfRangePercentage;
              weekData[`${island}_vpd`] = iData.vpd.outOfRangePercentage;
              // Para CO2, usar el promedio de la parcela para todas las islas
              const co2Data = weeklyAnalysis.islands['i1']?.co2; // CO2 es el mismo para todas las islas
              weekData[`${island}_co2`] = co2Data?.outOfRangePercentage || 0;
              
              // Información adicional para tooltips
              weekData[`${island}_tempHours`] = iData.temperature.outOfRangeHours;
              weekData[`${island}_humidityHours`] = iData.humidity.outOfRangeHours;
              weekData[`${island}_vpdHours`] = iData.vpd.outOfRangeHours;
              weekData[`${island}_co2Hours`] = co2Data?.outOfRangeHours || 0;
              
              // Calcular horas de luces encendidas para esta semana
              const weekFilteredData = data.filter(d => d.week === week && d.year === selectedYear);
              let totalLightHours = 0;
              
              weekFilteredData.forEach(record => {
                const lightValue = record.lights[island as keyof typeof record.lights];
                if (lightValue > 0.5) { // Considerar encendido si > 0.5
                  totalLightHours += (5 / 60); // Cada registro = 5 minutos
                }
              });
              
              // Porcentaje basado en 126 horas máximas por semana (18h/día * 7 días)
              const lightUsagePercentage = (totalLightHours / 126) * 100;
              weekData[`${island}_lightHours`] = Math.round(totalLightHours * 100) / 100;
              weekData[`${island}_lightPercentage`] = Math.round(lightUsagePercentage * 100) / 100;
            }
          });
        }
        
        // Agregar datos del promedio si está seleccionado (independientemente de las islas)
        if (showAverage) {
          const allIslands = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'];
          const validIslands = allIslands.filter(island => weeklyAnalysis.islands[island]);
          
          if (validIslands.length > 0) {
            // Calcular promedios
            const avgTemp = validIslands.reduce((sum, island) => 
              sum + (weeklyAnalysis.islands[island].temperature?.outOfRangePercentage || 0), 0) / validIslands.length;
            const avgHumidity = validIslands.reduce((sum, island) => 
              sum + (weeklyAnalysis.islands[island].humidity?.outOfRangePercentage || 0), 0) / validIslands.length;
            const avgVpd = validIslands.reduce((sum, island) => 
              sum + (weeklyAnalysis.islands[island].vpd?.outOfRangePercentage || 0), 0) / validIslands.length;
            
            // Para CO2 usar el mismo valor que ya está calculado
            const co2Data = weeklyAnalysis.islands['i1']?.co2;
            
            // Calcular promedio de horas de luz
            const weekFilteredData = data.filter(d => d.week === week && d.year === selectedYear);
            let avgLightHours = 0;
            
            validIslands.forEach(island => {
              let totalLightHours = 0;
              weekFilteredData.forEach(record => {
                const lightValue = record.lights[island as keyof typeof record.lights];
                if (lightValue > 0.5) {
                  totalLightHours += (5 / 60);
                }
              });
              avgLightHours += totalLightHours;
            });
            avgLightHours = avgLightHours / validIslands.length;
            const avgLightPercentage = (avgLightHours / 126) * 100;
            
            // Agregar datos del promedio
            weekData['average_temperature'] = Math.round(avgTemp * 100) / 100;
            weekData['average_humidity'] = Math.round(avgHumidity * 100) / 100;
            weekData['average_vpd'] = Math.round(avgVpd * 100) / 100;
            weekData['average_co2'] = co2Data?.outOfRangePercentage || 0;
            weekData['average_lightHours'] = Math.round(avgLightHours * 100) / 100;
            weekData['average_lightPercentage'] = Math.round(avgLightPercentage * 100) / 100;
          }
        }
        
        results.push(weekData);
      }
    }
    
    return results;
  }, [data, selectedIslands, startWeek, endWeek, selectedYear, dynamicTargets, selectedPeriod, plantSchedule, showAverage]);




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
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Islas a Comparar
            </label>
            <div className="flex flex-wrap gap-3">
              {Object.entries(ISLAND_NAMES).map(([key, name]) => (
                <label key={key} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={selectedIslands.has(key)}
                    onChange={(e) => {
                      const newSelected = new Set(selectedIslands);
                      if (e.target.checked) {
                        newSelected.add(key);
                      } else {
                        newSelected.delete(key);
                      }
                      setSelectedIslands(newSelected);
                    }}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{name}</span>
                </label>
              ))}
            </div>
            <div className="mt-3 space-y-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={showAverage}
                  onChange={(e) => setShowAverage(e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="text-sm font-medium text-purple-700">📊 Promedio</span>
              </label>
              
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedIslands(new Set(Object.keys(ISLAND_NAMES)))}
                  className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                >
                  Todas
                </button>
                <button
                  onClick={() => setSelectedIslands(new Set())}
                  className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                >
                  Ninguna
                </button>
              </div>
            </div>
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
              {availableWeeks.map(week => (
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
              {availableWeeks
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

          <div className="flex items-end">
            <div className="text-sm text-gray-600">
              <p><strong>Período:</strong> {endWeek - startWeek + 1} semanas</p>
            </div>
          </div>
        </div>
      </div>


      {/* Gráficos separados por parámetro */}
      {evolutionData.length > 0 ? (
        <div className="space-y-6">
          {/* Grid de gráficos por parámetro */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gráfico de Temperatura */}
            <div className="card">
              <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center">
                🌡️ Temperatura - Tiempo Fuera de Rango
              </h4>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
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
                    <Tooltip 
                      formatter={(value: any, name: any) => [`${value}%`, name]}
                      labelFormatter={(label) => `${label} - Temperatura`}
                    />
                    <Legend 
                      onClick={(e) => {
                        const dataKey = e.dataKey as string;
                        handleLegendClick(dataKey);
                      }}
                      wrapperStyle={{ cursor: 'pointer' }}
                    />
                    
                    {Array.from(selectedIslands).map((island, index) => {
                      const lineKey = `${island}_temperature`;
                      return !hiddenLines.has(lineKey) ? (
                        <Line
                          key={lineKey}
                          type="monotone"
                          dataKey={lineKey}
                          stroke={`hsl(${0 + (index * 60)}, 70%, 50%)`}
                          strokeWidth={selectedIslands.size === 1 ? 3 : 2}
                          dot={{ strokeWidth: 2, r: selectedIslands.size === 1 ? 4 : 3 }}
                          name={ISLAND_NAMES[island as keyof typeof ISLAND_NAMES]}
                          strokeDasharray={index % 2 === 0 ? "0" : "5 5"}
                        />
                      ) : null;
                    })}
                    
                    {/* Línea del promedio si está seleccionada */}
                    {showAverage && !hiddenLines.has('average_temperature') && (
                      <Line
                        type="monotone"
                        dataKey="average_temperature"
                        stroke="#9333ea"
                        strokeWidth={4}
                        dot={{ strokeWidth: 3, r: 5, fill: '#9333ea' }}
                        name="📊 Promedio"
                        strokeDasharray="8 8"
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Gráfico de Humedad */}
            <div className="card">
              <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center">
                💧 Humedad - Tiempo Fuera de Rango
              </h4>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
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
                    <Tooltip 
                      formatter={(value: any, name: any) => [`${value}%`, name]}
                      labelFormatter={(label) => `${label} - Humedad`}
                    />
                    <Legend 
                      onClick={(e) => {
                        const dataKey = e.dataKey as string;
                        handleLegendClick(dataKey);
                      }}
                      wrapperStyle={{ cursor: 'pointer' }}
                    />
                    
                    {Array.from(selectedIslands).map((island, index) => {
                      const lineKey = `${island}_humidity`;
                      return !hiddenLines.has(lineKey) ? (
                        <Line
                          key={lineKey}
                          type="monotone"
                          dataKey={lineKey}
                          stroke={`hsl(${220 + (index * 60)}, 70%, 50%)`}
                          strokeWidth={selectedIslands.size === 1 ? 3 : 2}
                          dot={{ strokeWidth: 2, r: selectedIslands.size === 1 ? 4 : 3 }}
                          name={ISLAND_NAMES[island as keyof typeof ISLAND_NAMES]}
                          strokeDasharray={index % 2 === 0 ? "0" : "5 5"}
                        />
                      ) : null;
                    })}
                    
                    {/* Línea del promedio si está seleccionada */}
                    {showAverage && !hiddenLines.has('average_humidity') && (
                      <Line
                        type="monotone"
                        dataKey="average_humidity"
                        stroke="#9333ea"
                        strokeWidth={4}
                        dot={{ strokeWidth: 3, r: 5, fill: '#9333ea' }}
                        name="📊 Promedio"
                        strokeDasharray="8 8"
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Gráfico de VPD */}
            <div className="card">
              <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center">
                🌿 VPD - Tiempo Fuera de Rango
              </h4>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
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
                    <Tooltip 
                      formatter={(value: any, name: any) => [`${value}%`, name]}
                      labelFormatter={(label) => `${label} - VPD`}
                    />
                    <Legend 
                      onClick={(e) => {
                        const dataKey = e.dataKey as string;
                        handleLegendClick(dataKey);
                      }}
                      wrapperStyle={{ cursor: 'pointer' }}
                    />
                    
                    {Array.from(selectedIslands).map((island, index) => {
                      const lineKey = `${island}_vpd`;
                      return !hiddenLines.has(lineKey) ? (
                        <Line
                          key={lineKey}
                          type="monotone"
                          dataKey={lineKey}
                          stroke={`hsl(${120 + (index * 60)}, 70%, 50%)`}
                          strokeWidth={selectedIslands.size === 1 ? 3 : 2}
                          dot={{ strokeWidth: 2, r: selectedIslands.size === 1 ? 4 : 3 }}
                          name={ISLAND_NAMES[island as keyof typeof ISLAND_NAMES]}
                          strokeDasharray={index % 2 === 0 ? "0" : "5 5"}
                        />
                      ) : null;
                    })}
                    
                    {/* Línea del promedio si está seleccionada */}
                    {showAverage && !hiddenLines.has('average_vpd') && (
                      <Line
                        type="monotone"
                        dataKey="average_vpd"
                        stroke="#9333ea"
                        strokeWidth={4}
                        dot={{ strokeWidth: 3, r: 5, fill: '#9333ea' }}
                        name="📊 Promedio"
                        strokeDasharray="8 8"
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Gráfico de CO2 (promedio de toda la parcela) */}
            <div className="card">
              <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center">
                🌬️ CO2 - Tiempo Fuera de Rango
                <span className="text-xs text-gray-500 ml-2">(Promedio de toda la parcela)</span>
              </h4>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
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
                    <Tooltip 
                      formatter={(value: any, name: any) => [`${value}%`, 'CO2 Parcela']}
                      labelFormatter={(label) => `${label} - CO2`}
                    />
                    <Legend />
                    
                    {/* Solo una línea para CO2 que representa toda la parcela */}
                    <Line
                      type="monotone"
                      dataKey="i1_co2"
                      stroke="#8b5cf6"
                      strokeWidth={3}
                      dot={{ strokeWidth: 2, r: 4 }}
                      name="CO2 Parcela"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Gráfico de Evolución de Uso de Luces */}
            <div className="card lg:col-span-2">
              <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center">
                💡 Evolución del Uso de Luces - Porcentaje de Tiempo Encendidas
              </h4>
              <div className="mb-3 text-sm text-gray-600">
                <p>Porcentaje de tiempo que las luces estuvieron encendidas por semana (126h = 100%, equivale a 18h/día)</p>
              </div>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={evolutionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis 
                      domain={[0, 'dataMax + 10']}
                      label={{ 
                        value: 'Uso de Luces (%)', 
                        angle: -90, 
                        position: 'insideLeft',
                        style: { textAnchor: 'middle' }
                      }}
                    />
                    <Tooltip 
                      formatter={(value: any, name: any, props: any) => {
                        if (typeof name === 'string' && name.includes('_lightPercentage')) {
                          const island = name.split('_')[0];
                          const hours = props.payload[`${island}_lightHours`];
                          return [`${value}% (${hours}h)`, ISLAND_NAMES[island as keyof typeof ISLAND_NAMES]];
                        }
                        return [`${value}%`, name];
                      }}
                      labelFormatter={(label) => `${label} - Uso de Luces`}
                    />
                    <Legend 
                      onClick={(e) => {
                        const dataKey = e.dataKey as string;
                        handleLegendClick(dataKey);
                      }}
                      wrapperStyle={{ cursor: 'pointer' }}
                    />
                    
                    {/* Línea de referencia 100% */}
                    <Line
                      type="monotone"
                      dataKey={() => 100}
                      stroke="#ef4444"
                      strokeWidth={2}
                      strokeDasharray="8 8"
                      dot={false}
                      name="Objetivo (100%)"
                    />
                    
                    {Array.from(selectedIslands).map((island, index) => {
                      const lineKey = `${island}_lightPercentage`;
                      return !hiddenLines.has(lineKey) ? (
                        <Line
                          key={lineKey}
                          type="monotone"
                          dataKey={lineKey}
                          stroke={`hsl(${45 + (index * 60)}, 70%, 50%)`}
                          strokeWidth={selectedIslands.size === 1 ? 3 : 2}
                          dot={{ strokeWidth: 2, r: selectedIslands.size === 1 ? 4 : 3 }}
                          name={ISLAND_NAMES[island as keyof typeof ISLAND_NAMES]}
                          strokeDasharray={index % 2 === 0 ? "0" : "5 5"}
                        />
                      ) : null;
                    })}
                    
                    {/* Línea del promedio si está seleccionada */}
                    {showAverage && !hiddenLines.has('average_lightPercentage') && (
                      <Line
                        type="monotone"
                        dataKey="average_lightPercentage"
                        stroke="#9333ea"
                        strokeWidth={4}
                        dot={{ strokeWidth: 3, r: 5, fill: '#9333ea' }}
                        name="📊 Promedio"
                        strokeDasharray="8 8"
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card text-center py-12">
          <p className="text-gray-500">
            No hay datos disponibles para el período seleccionado
          </p>
        </div>
      )}

      {/* Gráfico de Uso de Luces */}
      {evolutionData.length > 0 && selectedIslands.size === 1 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            💡 Uso de Luces - {ISLAND_NAMES[Array.from(selectedIslands)[0] as keyof typeof ISLAND_NAMES]}
          </h3>
          <div className="mb-3 text-sm text-gray-600">
            <p>Porcentaje de uso de luces (126h = 100%). Valores superiores al 100% indican uso excesivo.</p>
          </div>
          
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={evolutionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis 
                  domain={[0, 'dataMax + 10']}
                  label={{ 
                    value: 'Uso de Luces (%)', 
                    angle: -90, 
                    position: 'insideLeft',
                    style: { textAnchor: 'middle' }
                  }}
                />
                <Tooltip 
                  formatter={(value: any, name: string, props: any) => {
                    if (name === 'Uso Real de Luces') {
                      const hours = props.payload.totalLightHours;
                      return [`${value}% (${hours}h)`, 'Uso de Luces'];
                    }
                    return [`${value}%`, name];
                  }}
                  labelFormatter={(label) => `${label} - ${ISLAND_NAMES[Array.from(selectedIslands)[0] as keyof typeof ISLAND_NAMES]}`}
                />
                <Legend />
                
                {/* Línea de referencia 100% */}
                <Line
                  type="monotone"
                  dataKey={() => 100}
                  stroke="#ef4444"
                  strokeWidth={2}
                  strokeDasharray="8 8"
                  dot={false}
                  name="Objetivo (100%)"
                />
                
                {/* Línea de uso real */}
                <Line
                  type="monotone"
                  dataKey="lightUsagePercentage"
                  stroke="#fbbf24"
                  strokeWidth={3}
                  dot={{ strokeWidth: 2, r: 5, fill: '#fbbf24' }}
                  name="Uso Real de Luces"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Nuevos gráficos para mejorar cultivo */}
      {evolutionData.length > 0 && selectedIslands.size === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfico de Eficiencia de Cultivo */}
          <div className="card">
            <h4 className="text-md font-semibold text-gray-900 mb-4">
              🏆 Eficiencia de Cultivo
            </h4>
            <div className="mb-3 text-sm text-gray-600">
              <p>Porcentaje de tiempo dentro del rango óptimo</p>
            </div>
            
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={evolutionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis 
                    domain={[0, 100]}
                    label={{ 
                      value: 'Eficiencia (%)', 
                      angle: -90, 
                      position: 'insideLeft',
                      style: { textAnchor: 'middle' }
                    }}
                  />
                  <Tooltip 
                    formatter={(value: any) => [`${(100 - value).toFixed(1)}%`, 'Eficiencia']}
                    labelFormatter={(label) => `${label} - Eficiencia de Cultivo`}
                  />
                  
                  <Bar
                    dataKey="efficiency"
                    fill="#10b981"
                    name="Eficiencia"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráfico de Tendencia de Mejora */}
          <div className="card">
            <h4 className="text-md font-semibold text-gray-900 mb-4">
              📈 Tendencia de Mejora
            </h4>
            <div className="mb-3 text-sm text-gray-600">
              <p>Cambio semanal en el rendimiento</p>
            </div>
            
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={evolutionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis 
                    label={{ 
                      value: 'Cambio (%)', 
                      angle: -90, 
                      position: 'insideLeft',
                      style: { textAnchor: 'middle' }
                    }}
                  />
                  <Tooltip 
                    formatter={(value: any) => [`${value > 0 ? '+' : ''}${value}%`, 'Cambio']}
                    labelFormatter={(label) => `${label} - Cambio vs Semana Anterior`}
                  />
                  
                  <Line
                    type="monotone"
                    dataKey="weeklyChange"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ strokeWidth: 2, r: 4 }}
                    name="Cambio Semanal"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>


        </div>
      )}

    </div>
  );
};