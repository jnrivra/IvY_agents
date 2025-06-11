import React, { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, Minus, AlertCircle, CheckCircle, BarChart3, Calendar, Target } from 'lucide-react';
import { ComparisonData, SensorData } from '../types/data';
import { ISLAND_NAMES, PARAMETER_NAMES, UNITS } from '../utils/constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ComparisonStatus } from './ComparisonStatus';

interface ComparisonToolV2Props {
  onCompare: (
    week1: number,
    year1: number,
    week2: number,
    year2: number,
    parameter: string,
    island: string
  ) => void;
  comparisonResult: ComparisonData | null;
  availableWeeks: { week: number; year: number }[];
  data: SensorData[];
}

export const ComparisonToolV2: React.FC<ComparisonToolV2Props> = ({
  onCompare,
  comparisonResult,
  availableWeeks,
  data
}) => {
  // Inicializar con las primeras semanas disponibles
  const [week1, setWeek1] = useState<number>(availableWeeks[0]?.week || 1);
  const [year1, setYear1] = useState<number>(availableWeeks[0]?.year || 2025);
  const [week2, setWeek2] = useState<number>(availableWeeks[1]?.week || 2);
  const [year2, setYear2] = useState<number>(availableWeeks[1]?.year || 2025);
  const [parameter, setParameter] = useState<string>('temperature');
  const [island, setIsland] = useState<string>('i1');

  // Verificar si las semanas seleccionadas tienen datos
  const week1HasData = useMemo(() => {
    return data.some(d => d.week === week1 && d.year === year1);
  }, [data, week1, year1]);

  const week2HasData = useMemo(() => {
    return data.some(d => d.week === week2 && d.year === year2);
  }, [data, week2, year2]);

  // Obtener estadísticas de cada semana
  const week1Stats = useMemo(() => {
    const weekData = data.filter(d => d.week === week1 && d.year === year1);
    if (weekData.length === 0) return null;

    const values = weekData.map(d => {
      switch (parameter) {
        case 'temperature':
          return d.temperature[island as keyof typeof d.temperature];
        case 'humidity':
          return d.humidity[island as keyof typeof d.humidity];
        case 'vpd':
          return d.vpd[island as keyof typeof d.vpd];
        case 'co2':
          return d.co2;
        default:
          return 0;
      }
    }).filter(v => !isNaN(v));

    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const stdDev = Math.sqrt(values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length);

    return {
      count: values.length,
      avg: Math.round(avg * 100) / 100,
      min: Math.round(min * 100) / 100,
      max: Math.round(max * 100) / 100,
      stdDev: Math.round(stdDev * 100) / 100
    };
  }, [data, week1, year1, parameter, island]);

  const week2Stats = useMemo(() => {
    const weekData = data.filter(d => d.week === week2 && d.year === year2);
    if (weekData.length === 0) return null;

    const values = weekData.map(d => {
      switch (parameter) {
        case 'temperature':
          return d.temperature[island as keyof typeof d.temperature];
        case 'humidity':
          return d.humidity[island as keyof typeof d.humidity];
        case 'vpd':
          return d.vpd[island as keyof typeof d.vpd];
        case 'co2':
          return d.co2;
        default:
          return 0;
      }
    }).filter(v => !isNaN(v));

    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const stdDev = Math.sqrt(values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length);

    return {
      count: values.length,
      avg: Math.round(avg * 100) / 100,
      min: Math.round(min * 100) / 100,
      max: Math.round(max * 100) / 100,
      stdDev: Math.round(stdDev * 100) / 100
    };
  }, [data, week2, year2, parameter, island]);

  // Datos para gráfico comparativo
  const chartData = useMemo(() => {
    if (!week1Stats || !week2Stats) return [];
    
    return [
      {
        name: `S${week1}/${year1}`,
        promedio: week1Stats.avg,
        min: week1Stats.min,
        max: week1Stats.max
      },
      {
        name: `S${week2}/${year2}`,
        promedio: week2Stats.avg,
        min: week2Stats.min,
        max: week2Stats.max
      }
    ];
  }, [week1Stats, week2Stats, week1, year1, week2, year2]);

  const handleCompare = () => {
    if (week1HasData && week2HasData) {
      onCompare(week1, year1, week2, year2, parameter, island);
    }
  };

  const getTrendIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-5 w-5 text-green-600" />;
    if (change < 0) return <TrendingDown className="h-5 w-5 text-red-600" />;
    return <Minus className="h-5 w-5 text-gray-600" />;
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getSignificanceLevel = (change: number, avgValue: number) => {
    const changePercent = Math.abs(change / avgValue) * 100;
    if (changePercent < 1) return { level: 'Sin significancia', color: 'text-gray-600', bg: 'bg-gray-50' };
    if (changePercent < 5) return { level: 'Cambio leve', color: 'text-blue-600', bg: 'bg-blue-50' };
    if (changePercent < 15) return { level: 'Cambio moderado', color: 'text-yellow-600', bg: 'bg-yellow-50' };
    return { level: 'Cambio significativo', color: 'text-red-600', bg: 'bg-red-50' };
  };


  return (
    <div className="space-y-6">
      {/* Status de las mejoras */}
      <ComparisonStatus />
      {/* Header */}
      <div className="card-gradient">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-lg">
            <TrendingUp className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Comparador Avanzado de Semanas</h3>
            <p className="text-sm text-gray-600">Análisis estadístico comparativo entre períodos</p>
          </div>
        </div>

        {/* Configuración de Comparación */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          {/* Semana 1 */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Primera Semana
            </label>
            <div className="space-y-2">
              <select
                value={`${week1}-${year1}`}
                onChange={(e) => {
                  const [w, y] = e.target.value.split('-').map(Number);
                  setWeek1(w);
                  setYear1(y);
                }}
                className="select-field"
              >
                {availableWeeks.map(({ week, year }) => (
                  <option key={`${week}-${year}`} value={`${week}-${year}`}>
                    S{week} - {year}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-1 text-xs">
                {week1HasData ? (
                  <>
                    <CheckCircle className="h-3 w-3 text-green-500" />
                    <span className="text-green-600">Datos disponibles</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3 w-3 text-red-500" />
                    <span className="text-red-600">Sin datos</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Semana 2 */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Segunda Semana
            </label>
            <div className="space-y-2">
              <select
                value={`${week2}-${year2}`}
                onChange={(e) => {
                  const [w, y] = e.target.value.split('-').map(Number);
                  setWeek2(w);
                  setYear2(y);
                }}
                className="select-field"
              >
                {availableWeeks.map(({ week, year }) => (
                  <option key={`${week}-${year}`} value={`${week}-${year}`}>
                    S{week} - {year}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-1 text-xs">
                {week2HasData ? (
                  <>
                    <CheckCircle className="h-3 w-3 text-green-500" />
                    <span className="text-green-600">Datos disponibles</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3 w-3 text-red-500" />
                    <span className="text-red-600">Sin datos</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Parámetro */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
              <Target className="h-4 w-4" />
              Parámetro
            </label>
            <select
              value={parameter}
              onChange={(e) => setParameter(e.target.value)}
              className="select-field"
            >
              <option value="temperature">🌡️ Temperatura</option>
              <option value="humidity">💧 Humedad</option>
              <option value="vpd">🌪️ VPD</option>
              <option value="co2">🌬️ CO2</option>
            </select>
          </div>

          {/* Isla */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Isla
            </label>
            <select
              value={island}
              onChange={(e) => setIsland(e.target.value)}
              className="select-field"
            >
              {Object.entries(ISLAND_NAMES).map(([key, name]) => (
                <option key={key} value={key}>{name}</option>
              ))}
            </select>
          </div>

          {/* Botón comparar */}
          <div className="flex items-end">
            <button
              onClick={handleCompare}
              disabled={!week1HasData || !week2HasData}
              className={`w-full py-2 px-4 rounded-lg font-medium transition-all ${
                week1HasData && week2HasData
                  ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white hover:from-orange-600 hover:to-red-700 shadow-lg hover:shadow-xl'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Comparar
            </button>
          </div>
        </div>

        {/* Stats Preview */}
        {(week1Stats || week2Stats) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {week1Stats && (
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-2">S{week1}/{year1} - Vista Previa</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-blue-600">Registros:</span>
                    <span className="font-bold text-blue-900 ml-1">{week1Stats.count}</span>
                  </div>
                  <div>
                    <span className="text-blue-600">Promedio:</span>
                    <span className="font-bold text-blue-900 ml-1">
                      {week1Stats.avg}{UNITS[parameter as keyof typeof UNITS]}
                    </span>
                  </div>
                  <div>
                    <span className="text-blue-600">Rango:</span>
                    <span className="font-bold text-blue-900 ml-1">
                      {week1Stats.min} - {week1Stats.max}
                    </span>
                  </div>
                  <div>
                    <span className="text-blue-600">Desv. Est:</span>
                    <span className="font-bold text-blue-900 ml-1">{week1Stats.stdDev}</span>
                  </div>
                </div>
              </div>
            )}

            {week2Stats && (
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <h4 className="font-semibold text-purple-900 mb-2">S{week2}/{year2} - Vista Previa</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-purple-600">Registros:</span>
                    <span className="font-bold text-purple-900 ml-1">{week2Stats.count}</span>
                  </div>
                  <div>
                    <span className="text-purple-600">Promedio:</span>
                    <span className="font-bold text-purple-900 ml-1">
                      {week2Stats.avg}{UNITS[parameter as keyof typeof UNITS]}
                    </span>
                  </div>
                  <div>
                    <span className="text-purple-600">Rango:</span>
                    <span className="font-bold text-purple-900 ml-1">
                      {week2Stats.min} - {week2Stats.max}
                    </span>
                  </div>
                  <div>
                    <span className="text-purple-600">Desv. Est:</span>
                    <span className="font-bold text-purple-900 ml-1">{week2Stats.stdDev}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Gráfico Comparativo */}
      {chartData.length > 0 && (
        <div className="card">
          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-500" />
            Comparación Visual
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    `${value}${UNITS[parameter as keyof typeof UNITS]}`, 
                    name === 'promedio' ? 'Promedio' : name === 'min' ? 'Mínimo' : 'Máximo'
                  ]}
                />
                <Bar dataKey="promedio" fill="#3B82F6" name="promedio" />
                <Bar dataKey="min" fill="#10B981" name="min" />
                <Bar dataKey="max" fill="#EF4444" name="max" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Resultados Detallados */}
      {comparisonResult && (
        <div className="card">
          <h4 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            Análisis Comparativo Detallado
          </h4>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Valor 1 */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
              <div className="text-center">
                <p className="text-sm font-medium text-blue-700 mb-2">
                  📅 Semana {comparisonResult.week1.week}/{comparisonResult.week1.year}
                </p>
                <p className="text-4xl font-bold text-blue-900 mb-2">
                  {comparisonResult.week1.value}
                  <span className="text-lg text-blue-600">
                    {UNITS[comparisonResult.parameter as keyof typeof UNITS]}
                  </span>
                </p>
                <p className="text-xs text-blue-600">
                  {ISLAND_NAMES[comparisonResult.island as keyof typeof ISLAND_NAMES]} - {PARAMETER_NAMES[comparisonResult.parameter as keyof typeof PARAMETER_NAMES]}
                </p>
                {week1Stats && (
                  <div className="mt-3 pt-3 border-t border-blue-200 text-xs text-blue-700">
                    <div>Rango: {week1Stats.min} - {week1Stats.max}</div>
                    <div>Desv. Est: ±{week1Stats.stdDev}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Cambio */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200">
              <div className="text-center">
                <div className="flex items-center justify-center mb-4">
                  {getTrendIcon(comparisonResult.difference)}
                </div>
                <p className={`text-3xl font-bold mb-2 ${getChangeColor(comparisonResult.difference)}`}>
                  {comparisonResult.difference > 0 ? '+' : ''}{comparisonResult.difference}
                  <span className="text-lg">
                    {UNITS[comparisonResult.parameter as keyof typeof UNITS]}
                  </span>
                </p>
                <p className={`text-lg font-medium mb-3 ${getChangeColor(comparisonResult.difference)}`}>
                  ({comparisonResult.percentageChange > 0 ? '+' : ''}{comparisonResult.percentageChange}%)
                </p>
                
                {/* Nivel de significancia */}
                {(() => {
                  const significance = getSignificanceLevel(comparisonResult.difference, comparisonResult.week1.value);
                  return (
                    <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${significance.bg} ${significance.color}`}>
                      {significance.level}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Valor 2 */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
              <div className="text-center">
                <p className="text-sm font-medium text-purple-700 mb-2">
                  📅 Semana {comparisonResult.week2.week}/{comparisonResult.week2.year}
                </p>
                <p className="text-4xl font-bold text-purple-900 mb-2">
                  {comparisonResult.week2.value}
                  <span className="text-lg text-purple-600">
                    {UNITS[comparisonResult.parameter as keyof typeof UNITS]}
                  </span>
                </p>
                <p className="text-xs text-purple-600">
                  {ISLAND_NAMES[comparisonResult.island as keyof typeof ISLAND_NAMES]} - {PARAMETER_NAMES[comparisonResult.parameter as keyof typeof PARAMETER_NAMES]}
                </p>
                {week2Stats && (
                  <div className="mt-3 pt-3 border-t border-purple-200 text-xs text-purple-700">
                    <div>Rango: {week2Stats.min} - {week2Stats.max}</div>
                    <div>Desv. Est: ±{week2Stats.stdDev}</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Interpretación Avanzada */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
            <h5 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              🔍 Análisis e Interpretación
            </h5>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h6 className="font-medium text-gray-800 mb-2">Cambio Absoluto:</h6>
                <p className="text-gray-700">
                  {comparisonResult.difference === 0 
                    ? 'No hay diferencia entre las semanas comparadas.'
                    : comparisonResult.difference > 0
                      ? `Incremento de ${Math.abs(comparisonResult.difference)}${UNITS[comparisonResult.parameter as keyof typeof UNITS]} en la segunda semana.`
                      : `Reducción de ${Math.abs(comparisonResult.difference)}${UNITS[comparisonResult.parameter as keyof typeof UNITS]} en la segunda semana.`
                  }
                </p>
              </div>
              
              <div>
                <h6 className="font-medium text-gray-800 mb-2">Cambio Relativo:</h6>
                <p className="text-gray-700">
                  {Math.abs(comparisonResult.percentageChange) < 1 
                    ? 'Cambio mínimo, dentro del rango de variabilidad normal.'
                    : Math.abs(comparisonResult.percentageChange) < 5
                      ? 'Cambio leve que puede indicar una tendencia.'
                      : Math.abs(comparisonResult.percentageChange) < 15
                        ? 'Cambio moderado que requiere atención.'
                        : 'Cambio significativo que indica un patrón importante.'
                  }
                </p>
              </div>
              
              {week1Stats && week2Stats && (
                <>
                  <div>
                    <h6 className="font-medium text-gray-800 mb-2">Variabilidad:</h6>
                    <p className="text-gray-700">
                      {week1Stats.stdDev < week2Stats.stdDev 
                        ? `La segunda semana fue ${((week2Stats.stdDev / week1Stats.stdDev - 1) * 100).toFixed(1)}% más variable.`
                        : week1Stats.stdDev > week2Stats.stdDev
                          ? `La primera semana fue ${((week1Stats.stdDev / week2Stats.stdDev - 1) * 100).toFixed(1)}% más variable.`
                          : 'Ambas semanas tuvieron variabilidad similar.'
                      }
                    </p>
                  </div>
                  
                  <div>
                    <h6 className="font-medium text-gray-800 mb-2">Consistencia de Datos:</h6>
                    <p className="text-gray-700">
                      Primera semana: {week1Stats.count} registros | Segunda semana: {week2Stats.count} registros
                      {Math.abs(week1Stats.count - week2Stats.count) > week1Stats.count * 0.1 && 
                        <span className="text-yellow-600"> (⚠️ Diferencia significativa en cantidad de datos)</span>
                      }
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mensaje de error si no hay datos */}
      {(!week1HasData || !week2HasData) && (
        <div className="card">
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Datos Insuficientes
            </h3>
            <p className="text-gray-600 mb-4">
              Una o ambas semanas seleccionadas no tienen datos disponibles.
            </p>
            <p className="text-sm text-gray-500">
              Selecciona semanas con datos disponibles (marcadas con ✅) para realizar la comparación.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};