import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Sprout, BarChart3, TrendingUp, Activity, Bug } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { ComparisonToolV2 } from './components/ComparisonToolV2';
import { EvolutionChart } from './components/EvolutionChart';
import { ComprehensiveWeeklyAnalysis } from './components/ComprehensiveWeeklyAnalysis';
import { DebugDataViewer } from './components/DebugDataViewer';
import { parseCSVData, analyzeWeeklyData, compareWeeks } from './utils/dataProcessor';
import { SensorData, ComparisonData, CropTargets, Targets, IslandCropMapping } from './types/data';
import { DEFAULT_CROP_TARGETS } from './utils/constants';
import { usePersistentState } from './hooks/usePersistentState';

function App() {
  const [data, setData] = useState<SensorData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = usePersistentState<'analysis' | 'comparison' | 'evolution' | 'debug'>('app-activeView', 'analysis');
  const [selectedWeek, setSelectedWeek] = usePersistentState<number>('app-selectedWeek', 1);
  const [selectedYear, setSelectedYear] = usePersistentState<number>('app-selectedYear', 2025);
  const [selectedPeriod, setSelectedPeriod] = usePersistentState<'all' | 'day' | 'night'>('app-selectedPeriod', 'all');
  const [sidebarCollapsed, setSidebarCollapsed] = usePersistentState<boolean>('app-sidebarCollapsed', false);
  const [comparisonResult, setComparisonResult] = useState<ComparisonData | null>(null);
  const [cropTargets, setCropTargets] = usePersistentState<CropTargets>('app-cropTargets', DEFAULT_CROP_TARGETS);
  const [islandCropMapping, setIslandCropMapping] = usePersistentState<IslandCropMapping>('app-islandCropMapping', {
    i1: 'lechuga',
    i2: 'lechuga',
    i3: 'lechuga',
    i4: 'albahaca',
    i5: 'albahaca',
    i6: 'albahaca'
  });
  const defaultPlantSchedule = useMemo(() => ({
    dayStart: 23,   // 11 PM - inicio del período de día (coincide con setpoints)
    dayEnd: 17,     // 5 PM - fin del período de día
    nightStart: 17, // 5 PM - inicio del período de noche
    nightEnd: 23    // 11 PM - fin del período de noche
  }), []);

  const [plantSchedule, setPlantSchedule] = usePersistentState('app-plantSchedule', defaultPlantSchedule);

  // Validar y corregir plantSchedule si tiene valores problemáticos
  useEffect(() => {
    if ((plantSchedule.dayStart === 6 && plantSchedule.dayEnd === 18) || 
        (plantSchedule.dayStart === 1 && plantSchedule.dayEnd === 3)) {
      // Detectar configuración problemática anterior y resetear
      console.log('Resetting plant schedule to match setpoints default (11PM-5PM)');
      setPlantSchedule(defaultPlantSchedule);
    }
  }, [plantSchedule, setPlantSchedule, defaultPlantSchedule]);

  const handleFileLoad = useCallback((csvContent: string, filename: string) => {
    try {
      setError(null);
      const parsedData = parseCSVData(csvContent);
      
      if (parsedData.length === 0) {
        setError('El archivo CSV no contiene datos válidos');
        return;
      }
      
      setData(parsedData);
      
      // Auto-select first available week and year
      const weekSet = new Set(parsedData.map(d => d.week));
      const yearSet = new Set(parsedData.map(d => d.year));
      const weeks = Array.from(weekSet).sort((a, b) => a - b);
      const years = Array.from(yearSet).sort((a, b) => a - b);
      if (weeks.length > 0) setSelectedWeek(weeks[0]);
      if (years.length > 0) setSelectedYear(years[0]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido al procesar el archivo CSV';
      setError(`Error al procesar el archivo: ${errorMessage}`);
    }
  }, [setSelectedWeek, setSelectedYear]);


  // Crear targets dinámicos basados en configuración de cultivos
  const dynamicTargets = useMemo((): Targets => {
    return {
      islands: {
        i1: cropTargets[islandCropMapping.i1],
        i2: cropTargets[islandCropMapping.i2],
        i3: cropTargets[islandCropMapping.i3],
        i4: cropTargets[islandCropMapping.i4],
        i5: cropTargets[islandCropMapping.i5],
        i6: cropTargets[islandCropMapping.i6]
      }
    };
  }, [cropTargets, islandCropMapping]);

  const weeklyAnalysis = useMemo(() => {
    if (data.length === 0) return null;
    return analyzeWeeklyData(data, selectedWeek, selectedYear, dynamicTargets, plantSchedule, selectedPeriod);
  }, [data, selectedWeek, selectedYear, dynamicTargets, plantSchedule, selectedPeriod]);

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

  const mainTabs = [
    { id: 'analysis', name: 'Análisis Semanal', icon: BarChart3 },
    { id: 'comparison', name: 'Comparación', icon: TrendingUp },
    { id: 'evolution', name: 'Evolución Temporal', icon: Activity },
    { id: 'debug', name: 'Debug', icon: Bug }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        data={data}
        onFileLoad={handleFileLoad}
        selectedWeek={selectedWeek}
        setSelectedWeek={setSelectedWeek}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        selectedPeriod={selectedPeriod}
        setSelectedPeriod={setSelectedPeriod}
        cropTargets={cropTargets}
        setCropTargets={setCropTargets}
        islandCropMapping={islandCropMapping}
        setIslandCropMapping={setIslandCropMapping}
        plantSchedule={plantSchedule}
        setPlantSchedule={setPlantSchedule}
        isCollapsed={sidebarCollapsed}
        setIsCollapsed={setSidebarCollapsed}
      />

      {/* Main Content Area */}
      <div className={`transition-all duration-300 min-h-screen ${
        sidebarCollapsed ? 'ml-16' : 'ml-96'
      }`}>
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
          <div className="px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg">
                  <Sprout className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">DataRabbit</h1>
                  <p className="text-sm text-gray-600">Análisis Histórico de Cultivo Vertical</p>
                </div>
              </div>
              
              {data.length > 0 && (
                <div className="bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                  <div className="text-sm font-medium text-green-800">
                    {data.length.toLocaleString()} registros cargados
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        {data.length > 0 && (
          <nav className="bg-white border-b border-gray-200">
            <div className="px-6">
              <div className="flex space-x-1 py-2">
                {mainTabs.map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeView === tab.id;
                  
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveView(tab.id as 'analysis' | 'comparison' | 'evolution' | 'debug')}
                      className={`
                        flex items-center space-x-2 py-2 px-4 rounded-lg font-medium text-sm transition-colors
                        ${isActive
                          ? 'bg-blue-100 text-blue-700 border border-blue-200'
                          : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                        }
                      `}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{tab.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>
        )}

        {/* Main Content */}
        <main className="p-6">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <div className="text-red-800 font-medium">
                  Error: {error}
                </div>
                <button
                  onClick={() => setError(null)}
                  className="ml-auto text-red-600 hover:text-red-800"
                >
                  ×
                </button>
              </div>
            </div>
          )}
          
          {data.length === 0 ? (
            <div className="flex items-center justify-center min-h-96">
              <div className="text-center">
                <Sprout className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  No hay datos cargados
                </h2>
                <p className="text-gray-600 mb-4">
                  Usa el panel de control izquierdo para cargar tu archivo CSV
                </p>
              </div>
            </div>
          ) : (
            <>
              {activeView === 'analysis' && weeklyAnalysis && (
                <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Análisis Semanal Detallado
                    </h2>
                    <p className="text-gray-600">
                      Análisis completo de parámetros por isla con gráficos y métricas detalladas
                    </p>
                  </div>
                  
                  <ComprehensiveWeeklyAnalysis
                    analysis={weeklyAnalysis}
                    islandCropMapping={islandCropMapping}
                    cropTargets={cropTargets}
                  />
                </div>
              )}


              {activeView === 'comparison' && (
                <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Comparación Histórica de Semanas
                    </h2>
                    <p className="text-gray-600">
                      Compara parámetros entre diferentes semanas para analizar evolución histórica
                    </p>
                  </div>
                  
                  <ComparisonToolV2
                    onCompare={handleCompare}
                    comparisonResult={comparisonResult}
                    availableWeeks={availableWeeks}
                    data={data}
                  />
                </div>
              )}

              {activeView === 'evolution' && (
                <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Evolución Temporal de Fuera de Rango
                    </h2>
                    <p className="text-gray-600">
                      Analiza la evolución de parámetros fuera de rango por isla en períodos específicos
                    </p>
                  </div>
                  
                  <EvolutionChart
                    data={data}
                    dynamicTargets={dynamicTargets}
                    selectedPeriod={selectedPeriod}
                    plantSchedule={plantSchedule}
                  />
                </div>
              )}


              {activeView === 'debug' && (
                <div>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Debug de Datos y Cálculos
                    </h2>
                    <p className="text-gray-600">
                      Verifica los datos raw y cálculos que alimentan los gráficos y análisis
                    </p>
                  </div>
                  
                  <DebugDataViewer
                    analysis={weeklyAnalysis}
                    rawData={data}
                    selectedWeek={selectedWeek}
                    selectedYear={selectedYear}
                  />
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;