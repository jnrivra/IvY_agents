import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { ComparisonData } from '../types/data';
import { ISLAND_NAMES, PARAMETER_NAMES, UNITS } from '../utils/constants';

interface ComparisonToolProps {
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
}

export const ComparisonTool: React.FC<ComparisonToolProps> = ({
  onCompare,
  comparisonResult,
  availableWeeks
}) => {
  const [week1, setWeek1] = useState<number>(1);
  const [year1, setYear1] = useState<number>(2025);
  const [week2, setWeek2] = useState<number>(2);
  const [year2, setYear2] = useState<number>(2025);
  const [parameter, setParameter] = useState<string>('temperature');
  const [island, setIsland] = useState<string>('i1');

  const handleCompare = () => {
    onCompare(week1, year1, week2, year2, parameter, island);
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

  return (
    <div className="card">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg">
          <TrendingUp className="h-6 w-6 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-900">
          Comparador de Semanas
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {/* Semana 1 */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Primera Semana
          </label>
          <div className="flex space-x-2">
            <select
              value={week1}
              onChange={(e) => setWeek1(Number(e.target.value))}
              className="select-field flex-1"
            >
              {Array.from({ length: 53 }, (_, i) => i + 1).map(week => (
                <option key={week} value={week}>Semana {week}</option>
              ))}
            </select>
            <select
              value={year1}
              onChange={(e) => setYear1(Number(e.target.value))}
              className="select-field w-24"
            >
              <option value={2024}>2024</option>
              <option value={2025}>2025</option>
            </select>
          </div>
        </div>

        {/* Semana 2 */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Segunda Semana
          </label>
          <div className="flex space-x-2">
            <select
              value={week2}
              onChange={(e) => setWeek2(Number(e.target.value))}
              className="select-field flex-1"
            >
              {Array.from({ length: 53 }, (_, i) => i + 1).map(week => (
                <option key={week} value={week}>Semana {week}</option>
              ))}
            </select>
            <select
              value={year2}
              onChange={(e) => setYear2(Number(e.target.value))}
              className="select-field w-24"
            >
              <option value={2024}>2024</option>
              <option value={2025}>2025</option>
            </select>
          </div>
        </div>

        {/* Parámetro */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Parámetro
          </label>
          <select
            value={parameter}
            onChange={(e) => setParameter(e.target.value)}
            className="select-field"
          >
            <option value="temperature">Temperatura</option>
            <option value="humidity">Humedad</option>
            <option value="vpd">VPD</option>
            <option value="co2">CO2</option>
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
            className="btn-primary w-full"
          >
            Comparar
          </button>
        </div>
      </div>

      {/* Resultados */}
      {comparisonResult && (
        <div className="border-t pt-6">
          <h4 className="text-md font-semibold text-gray-900 mb-4">
            Resultado de la Comparación
          </h4>

          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Valor 1 */}
              <div className="stat-card text-center">
                <p className="text-sm font-medium text-gray-600 mb-2">
                  Semana {comparisonResult.week1.week}/{comparisonResult.week1.year}
                </p>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                  {comparisonResult.week1.value}
                  {UNITS[comparisonResult.parameter as keyof typeof UNITS]}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  {ISLAND_NAMES[comparisonResult.island as keyof typeof ISLAND_NAMES]} - {PARAMETER_NAMES[comparisonResult.parameter as keyof typeof PARAMETER_NAMES]}
                </p>
              </div>

              {/* Cambio */}
              <div className="stat-card flex items-center justify-center">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-3">
                    {getTrendIcon(comparisonResult.difference)}
                  </div>
                  <p className={`text-2xl font-bold ${getChangeColor(comparisonResult.difference)}`}>
                    {comparisonResult.difference > 0 ? '+' : ''}{comparisonResult.difference}
                    {UNITS[comparisonResult.parameter as keyof typeof UNITS]}
                  </p>
                  <p className={`text-sm font-medium ${getChangeColor(comparisonResult.difference)}`}>
                    ({comparisonResult.percentageChange > 0 ? '+' : ''}{comparisonResult.percentageChange}%)
                  </p>
                </div>
              </div>

              {/* Valor 2 */}
              <div className="stat-card text-center">
                <p className="text-sm font-medium text-gray-600 mb-2">
                  Semana {comparisonResult.week2.week}/{comparisonResult.week2.year}
                </p>
                <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent">
                  {comparisonResult.week2.value}
                  {UNITS[comparisonResult.parameter as keyof typeof UNITS]}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  {ISLAND_NAMES[comparisonResult.island as keyof typeof ISLAND_NAMES]} - {PARAMETER_NAMES[comparisonResult.parameter as keyof typeof PARAMETER_NAMES]}
                </p>
              </div>
            </div>

            {/* Interpretación */}
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <span className="font-medium">Interpretación:</span> {' '}
                {comparisonResult.difference === 0 
                  ? 'No hay cambio entre las semanas comparadas.'
                  : comparisonResult.difference > 0
                    ? `Aumento de ${Math.abs(comparisonResult.difference)}${UNITS[comparisonResult.parameter as keyof typeof UNITS]} (${comparisonResult.percentageChange}%) en la segunda semana.`
                    : `Reducción de ${Math.abs(comparisonResult.difference)}${UNITS[comparisonResult.parameter as keyof typeof UNITS]} (${Math.abs(comparisonResult.percentageChange)}%) en la segunda semana.`
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};