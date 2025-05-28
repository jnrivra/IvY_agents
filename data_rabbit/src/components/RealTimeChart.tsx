import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { SensorData } from '../types/data';
import { ISLAND_NAMES, PARAMETER_NAMES, UNITS, ISLAND_TARGETS } from '../utils/constants';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface RealTimeChartProps {
  data: SensorData[];
  parameter: 'temperature' | 'humidity' | 'vpd' | 'co2';
  selectedIslands: string[];
}

export const RealTimeChart: React.FC<RealTimeChartProps> = ({
  data,
  parameter,
  selectedIslands
}) => {
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('24h');

  const getTimeRangeData = () => {
    const now = new Date();
    let startTime: Date;

    switch (timeRange) {
      case '1h':
        startTime = new Date(now.getTime() - 60 * 60 * 1000);
        break;
      case '6h':
        startTime = new Date(now.getTime() - 6 * 60 * 60 * 1000);
        break;
      case '24h':
        startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case '7d':
        startTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      default:
        startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }

    return data.filter(d => d.timestamp >= startTime);
  };

  const chartData = getTimeRangeData().map(reading => {
    const result: any = {
      timestamp: reading.timestamp,
      time: format(reading.timestamp, timeRange === '7d' ? 'dd/MM HH:mm' : 'HH:mm', { locale: es })
    };

    selectedIslands.forEach(island => {
      const islandKey = island as keyof SensorData['temperature'];
      switch (parameter) {
        case 'temperature':
          result[island] = reading.temperature[islandKey];
          break;
        case 'humidity':
          result[island] = reading.humidity[islandKey];
          break;
        case 'vpd':
          result[island] = reading.vpd[islandKey];
          break;
        case 'co2':
          result[island] = reading.co2;
          break;
      }
    });

    return result;
  });

  const colors = [
    '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#ff00ff'
  ];

  const getTargetRange = (island: string) => {
    const targets = ISLAND_TARGETS.islands[island];
    if (!targets) return null;

    switch (parameter) {
      case 'temperature':
        return { day: targets.temperature.day, night: targets.temperature.night };
      case 'humidity':
        return { day: targets.humidity.day, night: targets.humidity.night };
      case 'vpd':
        return targets.vpd;
      case 'co2':
        return targets.co2;
      default:
        return null;
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {ISLAND_NAMES[entry.dataKey as keyof typeof ISLAND_NAMES]}: {entry.value}
              {UNITS[parameter]}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Calcular líneas de referencia para targets
  const referenceLines = selectedIslands.length === 1 ? 
    (() => {
      const targetRange = getTargetRange(selectedIslands[0]);
      if (!targetRange) return [];
      
      if ('day' in targetRange) {
        return [
          <ReferenceLine key="day-min" y={targetRange.day.min} stroke="#22c55e" strokeDasharray="5 5" />,
          <ReferenceLine key="day-max" y={targetRange.day.max} stroke="#22c55e" strokeDasharray="5 5" />,
          <ReferenceLine key="night-min" y={targetRange.night.min} stroke="#3b82f6" strokeDasharray="5 5" />,
          <ReferenceLine key="night-max" y={targetRange.night.max} stroke="#3b82f6" strokeDasharray="5 5" />
        ];
      } else {
        return [
          <ReferenceLine key="min" y={targetRange.min} stroke="#22c55e" strokeDasharray="5 5" />,
          <ReferenceLine key="max" y={targetRange.max} stroke="#22c55e" strokeDasharray="5 5" />
        ];
      }
    })() : [];

  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 space-y-2 sm:space-y-0">
        <h3 className="text-lg font-semibold text-gray-900">
          {PARAMETER_NAMES[parameter]} en Tiempo Real
        </h3>
        
        <div className="flex space-x-2">
          {['1h', '6h', '24h', '7d'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range as any)}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                timeRange === range
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="time" 
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              label={{ 
                value: `${PARAMETER_NAMES[parameter]} (${UNITS[parameter]})`, 
                angle: -90, 
                position: 'insideLeft',
                style: { textAnchor: 'middle' }
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            
            {/* Líneas de referencia para targets */}
            {referenceLines}
            
            {/* Líneas de datos */}
            {selectedIslands.map((island, index) => (
              <Line
                key={island}
                type="monotone"
                dataKey={island}
                stroke={colors[index % colors.length]}
                strokeWidth={2}
                dot={false}
                name={ISLAND_NAMES[island as keyof typeof ISLAND_NAMES]}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Leyenda de targets */}
      {selectedIslands.length === 1 && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm font-medium text-gray-700 mb-2">Rangos objetivo:</p>
          {(() => {
            const targetRange = getTargetRange(selectedIslands[0]);
            if (!targetRange) return <p className="text-sm text-gray-500">No hay targets definidos</p>;
            
            if ('day' in targetRange) {
              return (
                <div className="flex space-x-4 text-sm">
                  <span className="flex items-center">
                    <div className="w-3 h-0.5 bg-green-500 mr-2"></div>
                    Día: {targetRange.day.min} - {targetRange.day.max}{UNITS[parameter]}
                  </span>
                  <span className="flex items-center">
                    <div className="w-3 h-0.5 bg-blue-500 mr-2"></div>
                    Noche: {targetRange.night.min} - {targetRange.night.max}{UNITS[parameter]}
                  </span>
                </div>
              );
            } else {
              return (
                <span className="flex items-center text-sm">
                  <div className="w-3 h-0.5 bg-green-500 mr-2"></div>
                  {targetRange.min} - {targetRange.max}{UNITS[parameter]}
                </span>
              );
            }
          })()}
        </div>
      )}
    </div>
  );
};