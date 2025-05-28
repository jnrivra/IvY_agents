import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { WeeklyAnalysis } from '../types/data';
import { ISLAND_NAMES, PARAMETER_NAMES, UNITS } from '../utils/constants';

interface WeeklyAnalysisCardProps {
  analysis: WeeklyAnalysis;
  parameter: 'temperature' | 'humidity' | 'vpd' | 'co2';
  metric: 'avg' | 'outOfRangePercentage';
}

export const WeeklyAnalysisCard: React.FC<WeeklyAnalysisCardProps> = ({
  analysis,
  parameter,
  metric
}) => {
  const chartData = Object.entries(analysis.islands).map(([island, data]) => {
    const paramData = data[parameter];
    if (!paramData) return null;

    return {
      island: ISLAND_NAMES[island as keyof typeof ISLAND_NAMES],
      value: paramData[metric],
      fullData: paramData
    };
  }).filter(Boolean);

  const getMetricLabel = () => {
    switch (metric) {
      case 'avg':
        return `Promedio ${PARAMETER_NAMES[parameter]} (${UNITS[parameter]})`;
      case 'outOfRangePercentage':
        return `Tiempo fuera de rango (%)`;
      default:
        return '';
    }
  };


  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload.fullData;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          <div className="space-y-1 text-sm">
            <p>Promedio: {data.avg}{UNITS[parameter]}</p>
            <p>Mínimo: {data.min}{UNITS[parameter]}</p>
            <p>Máximo: {data.max}{UNITS[parameter]}</p>
            <p>Fuera de rango: {data.outOfRangePercentage}%</p>
            <p>Horas fuera: {data.outOfRangeHours}h</p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card group">
      <div className="mb-6">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
            <span className="text-white text-sm font-bold">S{analysis.week}</span>
          </div>
          <h3 className="text-xl font-bold text-gray-900">
            {PARAMETER_NAMES[parameter]}
          </h3>
        </div>
        <p className="text-sm text-gray-600 font-medium">{getMetricLabel()}</p>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="island" 
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              label={{ 
                value: getMetricLabel(), 
                angle: -90, 
                position: 'insideLeft',
                style: { textAnchor: 'middle' }
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="value" 
              fill="#06b6d4"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla de datos detallados */}
      <div className="mt-6 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 px-3 font-medium text-gray-900">Isla</th>
              <th className="text-right py-2 px-3 font-medium text-gray-900">Promedio</th>
              <th className="text-right py-2 px-3 font-medium text-gray-900">Min/Max</th>
              <th className="text-right py-2 px-3 font-medium text-gray-900">% Fuera</th>
              <th className="text-right py-2 px-3 font-medium text-gray-900">Horas</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(analysis.islands).map(([island, data]) => {
              const paramData = data[parameter];
              if (!paramData) return null;

              return (
                <tr key={island} className="border-b border-gray-100">
                  <td className="py-2 px-3 font-medium text-gray-900">
                    {ISLAND_NAMES[island as keyof typeof ISLAND_NAMES]}
                  </td>
                  <td className="text-right py-2 px-3 text-gray-700">
                    {paramData.avg}{UNITS[parameter]}
                  </td>
                  <td className="text-right py-2 px-3 text-gray-700">
                    {paramData.min} / {paramData.max}
                  </td>
                  <td className="text-right py-2 px-3">
                    <span className={`
                      px-2 py-1 rounded text-xs font-medium
                      ${paramData.outOfRangePercentage > 20 ? 'bg-red-100 text-red-800' :
                        paramData.outOfRangePercentage > 10 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'}
                    `}>
                      {paramData.outOfRangePercentage}%
                    </span>
                  </td>
                  <td className="text-right py-2 px-3 text-gray-700">
                    {paramData.outOfRangeHours}h
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};