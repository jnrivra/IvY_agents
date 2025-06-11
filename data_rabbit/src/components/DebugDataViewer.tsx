import React, { useState } from 'react';
import { Bug, Table, Eye, EyeOff } from 'lucide-react';
import { WeeklyAnalysis, SensorData, ParameterAnalysis } from '../types/data';
import { ISLAND_NAMES, PARAMETER_NAMES, UNITS } from '../utils/constants';

interface DebugDataViewerProps {
  analysis: WeeklyAnalysis | null;
  rawData: SensorData[];
  selectedWeek: number;
  selectedYear: number;
}

export const DebugDataViewer: React.FC<DebugDataViewerProps> = ({
  analysis,
  rawData,
  selectedWeek,
  selectedYear
}) => {
  const [selectedIsland, setSelectedIsland] = useState<string>('i1');
  const [showRawData, setShowRawData] = useState(false);
  const [selectedParameter, setSelectedParameter] = useState<string>('temperature');
  const [debugWeek, setDebugWeek] = useState<number>(selectedWeek);
  const [debugYear, setDebugYear] = useState<number>(selectedYear);

  // Obtener semanas disponibles para el selector (siempre ejecutar hooks)
  const availableWeeks = React.useMemo(() => {
    const weeks = new Set<string>();
    rawData.forEach(d => {
      weeks.add(`${d.week}-${d.year}`);
    });
    return Array.from(weeks).map(w => {
      const [week, year] = w.split('-').map(Number);
      return { week, year };
    }).sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.week - b.week;
    });
  }, [rawData]);

  // Filtrar datos raw para la semana de debug seleccionada
  const weekRawData = rawData.filter(d => d.week === debugWeek && d.year === debugYear);

  if (!analysis) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <Bug className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay datos para debuggear</h3>
          <p className="text-gray-500">Selecciona una semana con datos válidos</p>
        </div>
      </div>
    );
  }
  
  // Obtener datos del parámetro e isla seleccionada (del análisis principal para comparación)
  const islandData = analysis?.islands[selectedIsland];
  const parameterData = islandData && selectedParameter !== 'lightAnalysis' ? 
    islandData[selectedParameter as keyof typeof islandData] as ParameterAnalysis : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-gradient">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg">
            <Bug className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Debug de Datos</h3>
            <p className="text-sm text-gray-600">Verificación de cálculos y datos raw</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Semana Debug
            </label>
            <select
              value={`${debugWeek}-${debugYear}`}
              onChange={(e) => {
                const [week, year] = e.target.value.split('-').map(Number);
                setDebugWeek(week);
                setDebugYear(year);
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
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Isla a Inspeccionar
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
              Parámetro
            </label>
            <select
              value={selectedParameter}
              onChange={(e) => setSelectedParameter(e.target.value)}
              className="select-field"
            >
              <option value="temperature">Temperatura</option>
              <option value="humidity">Humedad</option>
              <option value="vpd">VPD</option>
              {(selectedIsland === 'i1' || selectedIsland === 'i2') && (
                <option value="co2">CO2</option>
              )}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => setShowRawData(!showRawData)}
              className="btn-primary flex items-center gap-2"
            >
              {showRawData ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showRawData ? 'Ocultar' : 'Ver'} Datos Raw
            </button>
          </div>

          <div className="flex items-end">
            <div className="text-xs text-gray-600">
              <p><strong>Debug:</strong> S{debugWeek} {debugYear}</p>
              <p><strong>Principal:</strong> S{selectedWeek} {selectedYear}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Resumen de la Semana */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Table className="h-5 w-5 text-blue-500" />
          Resumen de Datos - Semana {selectedWeek}, {selectedYear}
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 rounded-lg p-3">
            <p className="text-sm text-blue-600 font-medium">Total Registros</p>
            <p className="text-2xl font-bold text-blue-800">{weekRawData.length}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-3">
            <p className="text-sm text-green-600 font-medium">Horas de Datos</p>
            <p className="text-2xl font-bold text-green-800">{Math.round((weekRawData.length * 5) / 60)}</p>
          </div>
          <div className="bg-purple-50 rounded-lg p-3">
            <p className="text-sm text-purple-600 font-medium">Primer Registro</p>
            <p className="text-xs font-bold text-purple-800">
              {weekRawData.length > 0 ? weekRawData[0].timestamp.toLocaleString() : 'N/A'}
            </p>
            <p className="text-xs text-purple-600">
              {weekRawData.length > 0 ? `Día: ${weekRawData[0].timestamp.toLocaleDateString('es-ES', { weekday: 'long' })}` : ''}
            </p>
          </div>
          <div className="bg-orange-50 rounded-lg p-3">
            <p className="text-sm text-orange-600 font-medium">Último Registro</p>
            <p className="text-xs font-bold text-orange-800">
              {weekRawData.length > 0 ? weekRawData[weekRawData.length - 1].timestamp.toLocaleString() : 'N/A'}
            </p>
            <p className="text-xs text-orange-600">
              {weekRawData.length > 0 ? `Día: ${weekRawData[weekRawData.length - 1].timestamp.toLocaleDateString('es-ES', { weekday: 'long' })}` : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Análisis Calculado */}
      {parameterData && 'avg' in parameterData && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            📊 Análisis Calculado - {PARAMETER_NAMES[selectedParameter as keyof typeof PARAMETER_NAMES]} ({ISLAND_NAMES[selectedIsland as keyof typeof ISLAND_NAMES]})
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 font-medium">Promedio</p>
              <p className="text-xl font-bold text-gray-800">
                {parameterData.avg.toFixed(2)}{UNITS[selectedParameter as keyof typeof UNITS]}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 font-medium">Min / Max</p>
              <p className="text-xl font-bold text-gray-800">
                {parameterData.min.toFixed(1)} / {parameterData.max.toFixed(1)}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 font-medium">% Fuera de Rango</p>
              <p className="text-xl font-bold text-gray-800">
                {parameterData.outOfRangePercentage.toFixed(1)}%
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 font-medium">Horas Fuera</p>
              <p className="text-xl font-bold text-gray-800">
                {parameterData.outOfRangeHours}h
              </p>
            </div>
          </div>

          {/* Métricas Avanzadas */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-blue-600 font-medium">Tendencia</p>
              <p className="text-lg font-bold text-blue-800">
                {parameterData.trend || '→ 0%'}
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-green-600 font-medium">Sesgo del Target</p>
              <p className="text-lg font-bold text-green-800">
                {parameterData.targetBias || '→'} {
                  parameterData.targetBias === '🔥' ? 'Muy alto' : 
                  parameterData.targetBias === '❄️' ? 'Muy bajo' : 'En target'
                }
              </p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <p className="text-sm text-yellow-600 font-medium">Estabilidad</p>
              <p className="text-lg font-bold text-yellow-800 capitalize">
                {parameterData.stability} ({parameterData.coefficientOfVariation?.toFixed(1)}%)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Estadísticas Detalladas */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          📈 Estadísticas Detalladas - {selectedParameter} ({ISLAND_NAMES[selectedIsland as keyof typeof ISLAND_NAMES]}) - Semana {debugWeek} {debugYear}
        </h3>
        
        {(() => {
          if (weekRawData.length === 0) return <p className="text-gray-500">No hay datos para calcular estadísticas</p>;
          
          // Extraer valores para el parámetro seleccionado
          const values = weekRawData.map(record => 
            selectedParameter === 'temperature' ? record.temperature[selectedIsland as keyof typeof record.temperature] :
            selectedParameter === 'humidity' ? record.humidity[selectedIsland as keyof typeof record.humidity] :
            selectedParameter === 'vpd' ? record.vpd[selectedIsland as keyof typeof record.vpd] :
            selectedParameter === 'co2' ? record.co2 : 0
          );
          
          // Estadísticas básicas
          const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
          const min = Math.min(...values);
          const max = Math.max(...values);
          const variance = values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length;
          const stdDev = Math.sqrt(variance);
          const range = max - min;
          
          // Estados de luz
          const lightStates = weekRawData.map(record => record.lights[selectedIsland as keyof typeof record.lights]);
          const lightOnCount = lightStates.filter(state => state === 1).length;
          const lightOffCount = lightStates.filter(state => state === 0).length;
          const lightOnHours = (lightOnCount * 5) / 60; // 5 min por registro
          const lightOffHours = (lightOffCount * 5) / 60;
          
          // Día/Noche calculado
          const dayTimeCount = weekRawData.filter(record => {
            const hour = record.timestamp.getHours();
            return hour >= 6 && hour < 22;
          }).length;
          const nightTimeCount = weekRawData.length - dayTimeCount;
          const dayTimeHours = (dayTimeCount * 5) / 60;
          const nightTimeHours = (nightTimeCount * 5) / 60;
          
          // Valores por período
          const dayValues = weekRawData
            .filter(record => record.timestamp.getHours() >= 6 && record.timestamp.getHours() < 22)
            .map(record => 
              selectedParameter === 'temperature' ? record.temperature[selectedIsland as keyof typeof record.temperature] :
              selectedParameter === 'humidity' ? record.humidity[selectedIsland as keyof typeof record.humidity] :
              selectedParameter === 'vpd' ? record.vpd[selectedIsland as keyof typeof record.vpd] :
              selectedParameter === 'co2' ? record.co2 : 0
            );
          
          const nightValues = weekRawData
            .filter(record => record.timestamp.getHours() < 6 || record.timestamp.getHours() >= 22)
            .map(record => 
              selectedParameter === 'temperature' ? record.temperature[selectedIsland as keyof typeof record.temperature] :
              selectedParameter === 'humidity' ? record.humidity[selectedIsland as keyof typeof record.humidity] :
              selectedParameter === 'vpd' ? record.vpd[selectedIsland as keyof typeof record.vpd] :
              selectedParameter === 'co2' ? record.co2 : 0
            );
          
          const dayAvg = dayValues.length > 0 ? dayValues.reduce((sum, val) => sum + val, 0) / dayValues.length : 0;
          const nightAvg = nightValues.length > 0 ? nightValues.reduce((sum, val) => sum + val, 0) / nightValues.length : 0;
          
          // Registros únicos por día
          const uniqueDays = new Set(weekRawData.map(record => record.timestamp.toDateString())).size;
          const recordsPerDay = weekRawData.length / uniqueDays;
          
          return (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Métrica</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-900">Valor</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Detalles</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Estadísticas del Parámetro */}
                  <tr className="border-b border-gray-100 bg-blue-50">
                    <td colSpan={3} className="py-2 px-4 font-semibold text-blue-900">
                      📊 Estadísticas del Parámetro
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Promedio</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900">
                      {avg.toFixed(3)}{UNITS[selectedParameter as keyof typeof UNITS]}
                    </td>
                    <td className="py-2 px-4 text-gray-600">Valor central de todos los registros</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Desviación Estándar</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900">
                      ±{stdDev.toFixed(3)}{UNITS[selectedParameter as keyof typeof UNITS]}
                    </td>
                    <td className="py-2 px-4 text-gray-600">Variabilidad de los datos</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Rango (Min - Max)</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900">
                      {min.toFixed(2)} - {max.toFixed(2)}{UNITS[selectedParameter as keyof typeof UNITS]}
                    </td>
                    <td className="py-2 px-4 text-gray-600">Amplitud: {range.toFixed(2)}{UNITS[selectedParameter as keyof typeof UNITS]}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Promedio Día</td>
                    <td className="text-right py-2 px-4 font-mono text-orange-700">
                      {dayAvg.toFixed(3)}{UNITS[selectedParameter as keyof typeof UNITS]}
                    </td>
                    <td className="py-2 px-4 text-gray-600">{dayValues.length} registros (6:00-22:00)</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Promedio Noche</td>
                    <td className="text-right py-2 px-4 font-mono text-blue-700">
                      {nightAvg.toFixed(3)}{UNITS[selectedParameter as keyof typeof UNITS]}
                    </td>
                    <td className="py-2 px-4 text-gray-600">{nightValues.length} registros (22:00-6:00)</td>
                  </tr>
                  
                  {/* Estados de Luz */}
                  <tr className="border-b border-gray-100 bg-yellow-50">
                    <td colSpan={3} className="py-2 px-4 font-semibold text-yellow-900">
                      💡 Estados de Luz (Sensor)
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Luz ON</td>
                    <td className="text-right py-2 px-4 font-mono text-yellow-700">
                      {lightOnCount} registros
                    </td>
                    <td className="py-2 px-4 text-gray-600">{lightOnHours.toFixed(1)}h ({((lightOnCount/weekRawData.length)*100).toFixed(1)}%)</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Luz OFF</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-700">
                      {lightOffCount} registros
                    </td>
                    <td className="py-2 px-4 text-gray-600">{lightOffHours.toFixed(1)}h ({((lightOffCount/weekRawData.length)*100).toFixed(1)}%)</td>
                  </tr>
                  
                  {/* Períodos Calculados */}
                  <tr className="border-b border-gray-100 bg-green-50">
                    <td colSpan={3} className="py-2 px-4 font-semibold text-green-900">
                      🕐 Períodos Calculados (Hora del día)
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Período Día</td>
                    <td className="text-right py-2 px-4 font-mono text-orange-700">
                      {dayTimeCount} registros
                    </td>
                    <td className="py-2 px-4 text-gray-600">{dayTimeHours.toFixed(1)}h ({((dayTimeCount/weekRawData.length)*100).toFixed(1)}%)</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Período Noche</td>
                    <td className="text-right py-2 px-4 font-mono text-blue-700">
                      {nightTimeCount} registros
                    </td>
                    <td className="py-2 px-4 text-gray-600">{nightTimeHours.toFixed(1)}h ({((nightTimeCount/weekRawData.length)*100).toFixed(1)}%)</td>
                  </tr>
                  
                  {/* Información General */}
                  <tr className="border-b border-gray-100 bg-purple-50">
                    <td colSpan={3} className="py-2 px-4 font-semibold text-purple-900">
                      📋 Información General
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Total Registros</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900">
                      {weekRawData.length}
                    </td>
                    <td className="py-2 px-4 text-gray-600">~{recordsPerDay.toFixed(0)} registros/día</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Días Únicos</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900">
                      {uniqueDays}
                    </td>
                    <td className="py-2 px-4 text-gray-600">Días con datos en la semana</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Cobertura Temporal</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900">
                      {((weekRawData.length * 5) / 60).toFixed(1)}h
                    </td>
                    <td className="py-2 px-4 text-gray-600">De 168h esperadas ({(((weekRawData.length * 5) / 60 / 168) * 100).toFixed(1)}%)</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Diferencia Día vs Noche</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900">
                      {(dayAvg - nightAvg).toFixed(3)}{UNITS[selectedParameter as keyof typeof UNITS]}
                    </td>
                    <td className="py-2 px-4 text-gray-600">
                      {dayAvg > nightAvg ? 'Día más alto' : dayAvg < nightAvg ? 'Noche más alta' : 'Iguales'}
                    </td>
                  </tr>
                  
                  {/* Debug Fechas Detallado */}
                  <tr className="border-b border-gray-100 bg-red-50">
                    <td colSpan={3} className="py-2 px-4 font-semibold text-red-900">
                      🚨 Debug Fechas y Semanas
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Primeros 3 Timestamps</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900 text-xs">
                      {weekRawData.slice(0, 3).map((record, i) => (
                        <div key={i}>{record.timestamp.toLocaleString()}</div>
                      ))}
                    </td>
                    <td className="py-2 px-4 text-gray-600">Para verificar parsing correcto</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Últimos 3 Timestamps</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900 text-xs">
                      {weekRawData.slice(-3).map((record, i) => (
                        <div key={i}>{record.timestamp.toLocaleString()}</div>
                      ))}
                    </td>
                    <td className="py-2 px-4 text-gray-600">Para verificar parsing correcto</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Rango de Fechas</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900 text-xs">
                      {weekRawData.length > 0 ? 
                        `${weekRawData[0].timestamp.toLocaleDateString()} - ${weekRawData[weekRawData.length - 1].timestamp.toLocaleDateString()}` 
                        : 'N/A'}
                    </td>
                    <td className="py-2 px-4 text-gray-600">
                      {weekRawData.length > 0 ? 
                        `${weekRawData[0].timestamp.toLocaleDateString('es-ES', { weekday: 'long' })} a ${weekRawData[weekRawData.length - 1].timestamp.toLocaleDateString('es-ES', { weekday: 'long' })}` 
                        : ''}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Horas de Inicio/Fin</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900 text-xs">
                      {weekRawData.length > 0 ? 
                        `${weekRawData[0].timestamp.getHours()}:${weekRawData[0].timestamp.getMinutes().toString().padStart(2, '0')} - ${weekRawData[weekRawData.length - 1].timestamp.getHours()}:${weekRawData[weekRawData.length - 1].timestamp.getMinutes().toString().padStart(2, '0')}` 
                        : 'N/A'}
                    </td>
                    <td className="py-2 px-4 text-gray-600">Debería ir de 00:00 a 23:55</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Días de la Semana</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900 text-xs">
                      {weekRawData.length > 0 ? (() => {
                        const days = new Set(weekRawData.map(record => 
                          record.timestamp.toLocaleDateString('es-ES', { weekday: 'short' })
                        ));
                        return Array.from(days).join(', ');
                      })() : 'N/A'}
                    </td>
                    <td className="py-2 px-4 text-gray-600">Debería tener: lun, mar, mié, jue, vie, sáb, dom</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Duración Real</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900">
                      {weekRawData.length > 0 ? (() => {
                        const start = weekRawData[0].timestamp.getTime();
                        const end = weekRawData[weekRawData.length - 1].timestamp.getTime();
                        const durationHours = (end - start) / (1000 * 60 * 60);
                        return `${durationHours.toFixed(1)}h`;
                      })() : 'N/A'}
                    </td>
                    <td className="py-2 px-4 text-gray-600">Debería ser ~168h (7 días)</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Horas Faltantes</td>
                    <td className="text-right py-2 px-4 font-mono text-red-700">
                      {weekRawData.length > 0 ? (() => {
                        const expectedRecords = 168 * 12; // 12 registros por hora (cada 5 min)
                        const missingRecords = expectedRecords - weekRawData.length;
                        const missingHours = missingRecords / 12;
                        return `${missingHours.toFixed(1)}h (${missingRecords} registros)`;
                      })() : 'N/A'}
                    </td>
                    <td className="py-2 px-4 text-gray-600">
                      {weekRawData.length > 0 ? (() => {
                        const coverage = (weekRawData.length / (168 * 12)) * 100;
                        return `Cobertura: ${coverage.toFixed(1)}%`;
                      })() : ''}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Registros por Hora</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900">
                      {weekRawData.length > 0 ? (() => {
                        const totalHours = weekRawData.length > 1 ? 
                          (weekRawData[weekRawData.length - 1].timestamp.getTime() - weekRawData[0].timestamp.getTime()) / (1000 * 60 * 60) : 0;
                        const recordsPerHour = totalHours > 0 ? weekRawData.length / totalHours : 0;
                        return `${recordsPerHour.toFixed(1)} reg/h`;
                      })() : 'N/A'}
                    </td>
                    <td className="py-2 px-4 text-gray-600">Esperado: 12 reg/h (cada 5 min)</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Datos Semana Filtrada</td>
                    <td className="text-right py-2 px-4 font-mono text-gray-900 text-xs">
                      S{debugWeek} {debugYear}
                    </td>
                    <td className="py-2 px-4 text-gray-600">
                      {(() => {
                        // Contar todos los registros por semana para comparar
                        const allWeeks = rawData.reduce((acc, record) => {
                          const key = `${record.week}-${record.year}`;
                          acc[key] = (acc[key] || 0) + 1;
                          return acc;
                        }, {} as Record<string, number>);
                        
                        const currentWeekKey = `${debugWeek}-${debugYear}`;
                        const totalForWeek = allWeeks[currentWeekKey] || 0;
                        
                        return `Total en dataset: ${totalForWeek} registros`;
                      })()}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Debug Registros Perdidos</td>
                    <td className="text-right py-2 px-4 font-mono text-red-700 text-xs">
                      {(() => {
                        // Buscar registros del 7 de abril con diferentes semanas asignadas
                        const april7Records = rawData.filter(record => {
                          const date = record.timestamp;
                          return date.getDate() === 7 && date.getMonth() === 3 && date.getFullYear() === 2025; // Abril = mes 3
                        });
                        
                        const weekGroups = april7Records.reduce((acc, record) => {
                          const key = `S${record.week}`;
                          acc[key] = (acc[key] || 0) + 1;
                          return acc;
                        }, {} as Record<string, number>);
                        
                        return Object.entries(weekGroups).map(([week, count]) => 
                          `${week}: ${count}reg`
                        ).join(', ');
                      })()}
                    </td>
                    <td className="py-2 px-4 text-gray-600">Registros del 7 de abril por semana asignada</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-2 px-4 text-gray-700">Registros 00:00-09:59</td>
                    <td className="text-right py-2 px-4 font-mono text-red-700 text-xs">
                      {(() => {
                        // Buscar registros de madrugada del lunes 7 de abril
                        const earlyMorningRecords = rawData.filter(record => {
                          const date = record.timestamp;
                          return date.getDate() === 7 && 
                                 date.getMonth() === 3 && 
                                 date.getFullYear() === 2025 && 
                                 date.getHours() < 10;
                        });
                        
                        if (earlyMorningRecords.length === 0) {
                          return 'No encontrados';
                        }
                        
                        return `${earlyMorningRecords.length} registros (S${earlyMorningRecords[0]?.week || '?'})`;
                      })()}
                    </td>
                    <td className="py-2 px-4 text-gray-600">Registros del lunes 7/4 antes de las 10:00</td>
                  </tr>
                </tbody>
              </table>
            </div>
          );
        })()}
      </div>

      {/* Datos Raw */}
      {showRawData && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            🔍 Datos Raw - {selectedParameter} ({ISLAND_NAMES[selectedIsland as keyof typeof ISLAND_NAMES]}) - Semana {debugWeek} {debugYear}
          </h3>
          
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="min-w-full text-xs">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="text-left py-2 px-3 font-medium text-gray-900">#</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-900">Timestamp</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-900">Valor</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-900">Estado Luz</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-900">Día/Noche</th>
                  <th className="text-left py-2 px-3 font-medium text-gray-900">En Rango</th>
                </tr>
              </thead>
              <tbody>
                {weekRawData.map((record, index) => {
                  const value = selectedParameter === 'temperature' ? record.temperature[selectedIsland as keyof typeof record.temperature] :
                               selectedParameter === 'humidity' ? record.humidity[selectedIsland as keyof typeof record.humidity] :
                               selectedParameter === 'vpd' ? record.vpd[selectedIsland as keyof typeof record.vpd] :
                               selectedParameter === 'co2' ? record.co2 : 0;
                  
                  const lightState = record.lights[selectedIsland as keyof typeof record.lights];
                  const calculatedDayTime = record.timestamp.getHours() >= 6 && record.timestamp.getHours() < 22;
                  
                  return (
                    <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="py-1 px-3 text-gray-600">{index + 1}</td>
                      <td className="py-1 px-3 text-gray-700 text-xs">
                        {record.timestamp.toLocaleString()}
                      </td>
                      <td className="py-1 px-3 text-gray-900 font-mono">
                        {value.toFixed(2)}{UNITS[selectedParameter as keyof typeof UNITS]}
                      </td>
                      <td className="py-1 px-3">
                        <span className={`px-2 py-1 rounded text-xs font-mono ${
                          lightState === 1 ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {lightState === 1 ? '💡 ON' : '⚫ OFF'} ({lightState})
                        </span>
                      </td>
                      <td className="py-1 px-3">
                        <span className={`px-2 py-1 rounded text-xs ${
                          calculatedDayTime ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {calculatedDayTime ? '☀️ Día' : '🌙 Noche'}
                        </span>
                      </td>
                      <td className="py-1 px-3">
                        {/* Aquí podrías agregar lógica para verificar si está en rango */}
                        <span className="text-gray-500">-</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="text-center py-3 text-gray-500 text-sm">
              Mostrando todos los {weekRawData.length} registros de la semana
            </div>
          </div>
        </div>
      )}

      {/* Light Analysis Debug */}
      {weekRawData.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            💡 Debug Análisis de Luz - {ISLAND_NAMES[selectedIsland as keyof typeof ISLAND_NAMES]} - Semana {debugWeek} {debugYear}
          </h3>
          
          {(() => {
            // Calcular análisis de luz para la semana de debug
            const lightStates = weekRawData.map(record => record.lights[selectedIsland as keyof typeof record.lights]);
            const lightOnCount = lightStates.filter(state => state === 1).length;
            const lightOffCount = lightStates.filter(state => state === 0).length;
            const lightOnHours = (lightOnCount * 5) / 60; // 5 min por registro
            const lightOffHours = (lightOffCount * 5) / 60;
            
            const TARGET_LIGHT_ON_HOURS = 112;
            const TARGET_LIGHT_OFF_HOURS = 56;
            
            return (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-yellow-50 rounded-lg p-4">
                  <p className="text-sm text-yellow-600 font-medium">Luz ON Real</p>
                  <p className="text-xl font-bold text-yellow-800">
                    {lightOnHours.toFixed(1)}h
                  </p>
                  <p className="text-xs text-yellow-600">
                    {lightOnCount} registros
                  </p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-blue-600 font-medium">Luz OFF Real</p>
                  <p className="text-xl font-bold text-blue-800">
                    {lightOffHours.toFixed(1)}h
                  </p>
                  <p className="text-xs text-blue-600">
                    {lightOffCount} registros
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-green-600 font-medium">Target ON</p>
                  <p className="text-xl font-bold text-green-800">
                    {TARGET_LIGHT_ON_HOURS}h
                  </p>
                  <p className="text-xs text-green-600">
                    Diferencia: {(lightOnHours - TARGET_LIGHT_ON_HOURS).toFixed(1)}h
                  </p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-purple-600 font-medium">Target OFF</p>
                  <p className="text-xl font-bold text-purple-800">
                    {TARGET_LIGHT_OFF_HOURS}h
                  </p>
                  <p className="text-xs text-purple-600">
                    Diferencia: {(lightOffHours - TARGET_LIGHT_OFF_HOURS).toFixed(1)}h
                  </p>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};