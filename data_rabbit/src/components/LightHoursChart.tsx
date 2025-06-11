import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Sun, Moon, Clock } from 'lucide-react';
import { WeeklyAnalysis } from '../types/data';
import { ISLAND_NAMES } from '../utils/constants';

interface LightHoursChartProps {
  analysis: WeeklyAnalysis;
}

export const LightHoursChart: React.FC<LightHoursChartProps> = ({ analysis }) => {
  // Preparar datos para el gráfico
  const chartData = Object.entries(analysis.islands)
    .filter(([_, data]) => data.lightAnalysis)
    .map(([island, data]) => {
      const lightAnalysis = data.lightAnalysis!;
      return {
        island: ISLAND_NAMES[island as keyof typeof ISLAND_NAMES],
        'Horas Luz ON (Real)': lightAnalysis.actualDayHours,
        'Horas Luz OFF (Real)': lightAnalysis.actualNightHours,
        'Target Luz ON': lightAnalysis.targetDayHours,
        'Target Luz OFF': lightAnalysis.targetNightHours
      };
    });

  if (chartData.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-yellow-500" />
          Análisis de Horas de Luz
        </h3>
        <p className="text-gray-500">No hay datos de luz disponibles para esta semana.</p>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-yellow-500" />
              <span className="text-sm">
                Luz ON: <strong>{data['Horas Luz ON (Real)']}h</strong> (target: {data['Target Luz ON']}h)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Moon className="h-4 w-4 text-blue-500" />
              <span className="text-sm">
                Luz OFF: <strong>{data['Horas Luz OFF (Real)']}h</strong> (target: {data['Target Luz OFF']}h)
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
          <Clock className="h-5 w-5 text-yellow-500" />
          Análisis de Horas de Luz
        </h3>
        <p className="text-sm text-gray-600">
          {chartData.length > 0 ? (
            <>Target: {chartData[0]['Target Luz ON']}h luz encendida / {chartData[0]['Target Luz OFF']}h luz apagada por semana. Muestra horas reales vs objetivos por isla.</>
          ) : (
            'Muestra horas reales vs objetivos por isla basado en configuración de setpoints.'
          )}
        </p>
      </div>

      {/* Gráfico principal */}
      <div className="mb-6" style={{ height: '300px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="island" 
              tick={{ fontSize: 12 }} 
              stroke="#6b7280"
            />
            <YAxis 
              tick={{ fontSize: 12 }} 
              stroke="#6b7280"
              label={{ value: 'Horas', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ paddingTop: '10px' }}
              content={({ payload }) => (
                <div className="flex flex-wrap justify-center gap-4 text-sm">
                  {payload?.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div 
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span>{entry.value}</span>
                    </div>
                  ))}
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-0.5 bg-red-600" style={{ borderTop: '2px dashed #dc2626' }} />
                    <span className="text-red-600 font-medium">Target ON</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-0.5 bg-blue-600" style={{ borderTop: '2px dashed #2563eb' }} />
                    <span className="text-blue-600 font-medium">Target OFF</span>
                  </div>
                </div>
              )}
            />
            
            {/* Líneas de referencia para targets dinámicos */}
            {chartData.length > 0 && (
              <>
                <ReferenceLine 
                  y={chartData[0]['Target Luz ON']} 
                  stroke="#dc2626" 
                  strokeWidth={2}
                  strokeDasharray="8 4" 
                  label={{ 
                    value: `Target ON: ${chartData[0]['Target Luz ON']}h`, 
                    position: "top",
                    style: { fill: '#dc2626', fontWeight: 'bold', fontSize: '12px' }
                  }} 
                />
                <ReferenceLine 
                  y={chartData[0]['Target Luz OFF']} 
                  stroke="#2563eb" 
                  strokeWidth={2}
                  strokeDasharray="8 4" 
                  label={{ 
                    value: `Target OFF: ${chartData[0]['Target Luz OFF']}h`, 
                    position: "bottom",
                    style: { fill: '#2563eb', fontWeight: 'bold', fontSize: '12px' }
                  }} 
                />
              </>
            )}
            
            {/* Barras de datos reales */}
            <Bar 
              dataKey="Horas Luz ON (Real)" 
              fill="#fbbf24" 
              name="Horas Luz ON (Real)"
              radius={[2, 2, 0, 0]}
            />
            <Bar 
              dataKey="Horas Luz OFF (Real)" 
              fill="#60a5fa" 
              name="Horas Luz OFF (Real)"
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla de resumen */}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left py-3 px-4 font-medium text-gray-900">Isla</th>
              <th className="text-center py-3 px-4 font-medium text-gray-900">
                <div className="flex items-center justify-center gap-1">
                  <Sun className="h-4 w-4 text-yellow-500" />
                  Luz ON
                </div>
              </th>
              <th className="text-center py-3 px-4 font-medium text-gray-900">
                <div className="flex items-center justify-center gap-1">
                  <Moon className="h-4 w-4 text-blue-500" />
                  Luz OFF
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(analysis.islands)
              .filter(([_, data]) => data.lightAnalysis)
              .map(([island, data]) => {
                const lightAnalysis = data.lightAnalysis!;
                
                return (
                  <tr key={island} className="border-b border-gray-100">
                    <td className="py-3 px-4 font-medium text-gray-900">
                      {ISLAND_NAMES[island as keyof typeof ISLAND_NAMES]}
                    </td>
                    <td className="text-center py-3 px-4">
                      <div className="text-gray-700">
                        {lightAnalysis.actualDayHours}h
                        <div className="text-xs text-gray-500">
                          ({lightAnalysis.dayHoursDifference > 0 ? '+' : ''}{lightAnalysis.dayHoursDifference}h)
                        </div>
                      </div>
                    </td>
                    <td className="text-center py-3 px-4">
                      <div className="text-gray-700">
                        {lightAnalysis.actualNightHours}h
                        <div className="text-xs text-gray-500">
                          ({lightAnalysis.nightHoursDifference > 0 ? '+' : ''}{lightAnalysis.nightHoursDifference}h)
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Nota explicativa */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Nota:</strong> Los targets se calculan automáticamente basados en el horario configurado en setpoints. 
          Las diferencias muestran desviaciones del target ideal. 
          {chartData.length > 0 && (
            <>Targets actuales: {chartData[0]['Target Luz ON']}h luz ON / {chartData[0]['Target Luz OFF']}h luz OFF por semana.</>
          )}
        </p>
      </div>
    </div>
  );
};