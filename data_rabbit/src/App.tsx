import React, { useState, useCallback, useMemo } from 'react';
import { Sprout, BarChart3, TrendingUp, Settings, Activity } from 'lucide-react';
import { FileUpload } from './components/FileUpload';
import { WeeklyAnalysisCard } from './components/WeeklyAnalysisCard';
import { ComparisonTool } from './components/ComparisonTool';
import { TargetConfigPanel } from './components/TargetConfigPanel';
import { EvolutionChart } from './components/EvolutionChart';
import { parseCSVData, analyzeWeeklyData, compareWeeks } from './utils/dataProcessor';
import { SensorData, ComparisonData, CropTargets, Targets } from './types/data';
import { DEFAULT_CROP_TARGETS } from './utils/constants';

function App() {
  const [data, setData] = useState<SensorData[]>([]);
  const [activeTab, setActiveTab] = useState<'upload' | 'analysis' | 'comparison' | 'evolution'>('upload');
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [selectedParameter, setSelectedParameter] = useState<'temperature' | 'humidity' | 'vpd' | 'co2'>('temperature');
  const [comparisonResult, setComparisonResult] = useState<ComparisonData | null>(null);
  const [cropTargets, setCropTargets] = useState<CropTargets>(DEFAULT_CROP_TARGETS);

  const handleFileLoad = useCallback((csvContent: string, filename: string) => {
    try {
      const parsedData = parseCSVData(csvContent);
      setData(parsedData);
      
      if (parsedData.length > 0) {
        setActiveTab('analysis');
      }
    } catch (error) {
      console.error('Error parsing CSV:', error);
    }
  }, []);

  // Crear targets dinámicos basados en configuración de cultivos
  const dynamicTargets = useMemo((): Targets => {
    return {
      islands: {
        i1: cropTargets.lechuga,  // Isla 1: Lechuga (Engorda)
        i2: cropTargets.lechuga,  // Isla 2: Lechuga (Engorda)
        i3: cropTargets.lechuga,  // Isla 3: Lechuga (Almácigo)
        i4: cropTargets.lechuga,  // Isla 4: Lechuga (Engorda)
        i5: cropTargets.albahaca, // Isla 5: Albahaca (Sector B)
        i6: cropTargets.albahaca  // Isla 6: Albahaca (Sector B)
      }
    };
  }, [cropTargets]);

  const weeklyAnalysis = useMemo(() => {
    if (data.length === 0) return null;
    return analyzeWeeklyData(data, selectedWeek, selectedYear, dynamicTargets);
  }, [data, selectedWeek, selectedYear, dynamicTargets]);

  const availableWeeks = useMemo(() => {
    const weeks = new Set<string>();
    data.forEach(d => {
      weeks.add(`${d.week}-${d.year}`);
    });
    return Array.from(weeks).map(w => {
      const [week, year] = w.split('-');
      return { week: Number(week), year: Number(year) };
    }).sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.week - b.week;
    });
  }, [data]);

  const handleCompare = useCallback((
    week1: number, year1: number, 
    week2: number, year2: number, 
    parameter: string, island: string
  ) => {
    const result = compareWeeks(data, week1, year1, week2, year2, parameter, island);
    setComparisonResult(result);
  }, [data]);

  const handleUpdateTargets = useCallback((newTargets: CropTargets) => {
    setCropTargets(newTargets);
  }, []);

  const tabs = [
    { id: 'upload', name: 'Cargar Datos', icon: Settings },
    { id: 'analysis', name: 'Análisis Semanal', icon: BarChart3 },
    { id: 'comparison', name: 'Comparación', icon: TrendingUp },
    { id: 'evolution', name: 'Evolución Temporal', icon: Activity }
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="header-gradient shadow-lg border-b border-white/30 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl shadow-lg">
                <Sprout className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  DataRabbit
                </h1>
                <p className="text-sm text-gray-600 font-medium">Análisis Histórico de Cultivo Vertical</p>
              </div>
            </div>
            
            {data.length > 0 && (
              <div className="glass-effect px-4 py-2">
                <div className="text-sm font-semibold text-gray-700">
                  {data.length.toLocaleString()} <span className="text-gray-500">registros</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-2 overflow-x-auto py-2">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isDisabled = tab.id !== 'upload' && data.length === 0;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  disabled={isDisabled}
                  className={`
                    flex items-center space-x-3 py-3 px-6 rounded-xl font-medium text-sm whitespace-nowrap transition-all duration-200 transform
                    ${isActive
                      ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg scale-105'
                      : isDisabled 
                        ? 'text-gray-400 cursor-not-allowed'
                        : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100 hover:scale-105'
                    }
                  `}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {activeTab === 'upload' && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Cargar Datos de Sensores
              </h2>
              <p className="text-gray-600">
                Sube tu archivo CSV con los datos de las islas de cultivo para comenzar el análisis
              </p>
            </div>
            <FileUpload onFileLoad={handleFileLoad} />
          </div>
        )}


        {activeTab === 'analysis' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Análisis Histórico Semanal
                </h2>
                <p className="text-gray-600">
                  Análisis retrospectivo detallado por semana y parámetro
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                <div className="flex space-x-2">
                  <select
                    value={selectedWeek}
                    onChange={(e) => setSelectedWeek(Number(e.target.value))}
                    className="select-field"
                  >
                    {Array.from({ length: 53 }, (_, i) => i + 1).map(week => (
                      <option key={week} value={week}>Semana {week}</option>
                    ))}
                  </select>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="select-field"
                  >
                    <option value={2024}>2024</option>
                    <option value={2025}>2025</option>
                  </select>
                </div>
                
                <select
                  value={selectedParameter}
                  onChange={(e) => setSelectedParameter(e.target.value as any)}
                  className="select-field"
                >
                  <option value="temperature">Temperatura</option>
                  <option value="humidity">Humedad</option>
                  <option value="vpd">VPD</option>
                  <option value="co2">CO2</option>
                </select>
              </div>
            </div>

            {weeklyAnalysis ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <WeeklyAnalysisCard
                  analysis={weeklyAnalysis}
                  parameter={selectedParameter}
                  metric="avg"
                />
                <WeeklyAnalysisCard
                  analysis={weeklyAnalysis}
                  parameter={selectedParameter}
                  metric="outOfRangePercentage"
                />
              </div>
            ) : (
              <div className="card text-center py-12">
                <p className="text-gray-500">
                  No hay datos disponibles para la semana {selectedWeek}/{selectedYear}
                </p>
              </div>
            )}

            <TargetConfigPanel 
              cropTargets={cropTargets}
              onUpdateTargets={handleUpdateTargets}
            />
          </div>
        )}


        {activeTab === 'comparison' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Comparación Histórica de Semanas
              </h2>
              <p className="text-gray-600">
                Compara parámetros entre diferentes semanas para analizar evolución histórica
              </p>
            </div>
            
            <ComparisonTool
              onCompare={handleCompare}
              comparisonResult={comparisonResult}
              availableWeeks={availableWeeks}
            />

            <TargetConfigPanel 
              cropTargets={cropTargets}
              onUpdateTargets={handleUpdateTargets}
            />
          </div>
        )}

        {activeTab === 'evolution' && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Evolución Temporal de Fueras de Rango
              </h2>
              <p className="text-gray-600">
                Analiza la evolución de parámetros fuera de rango por isla en períodos específicos
              </p>
            </div>
            
            <EvolutionChart
              data={data}
              dynamicTargets={dynamicTargets}
            />

            <TargetConfigPanel 
              cropTargets={cropTargets}
              onUpdateTargets={handleUpdateTargets}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;