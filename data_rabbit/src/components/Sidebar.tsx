import React, { useState } from 'react';
import { Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { FileUpload } from './FileUpload';
import { SetpointsPanel } from './SetpointsPanel';
import { SensorData, CropTargets, IslandCropMapping } from '../types/data';

interface SidebarProps {
  data: SensorData[];
  onFileLoad: (csvContent: string, filename: string) => void;
  selectedWeek: number;
  setSelectedWeek: (week: number) => void;
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  selectedPeriod: 'all' | 'day' | 'night';
  setSelectedPeriod: (period: 'all' | 'day' | 'night') => void;
  cropTargets: CropTargets;
  setCropTargets: (targets: CropTargets) => void;
  islandCropMapping: IslandCropMapping;
  setIslandCropMapping: (mapping: IslandCropMapping) => void;
  plantSchedule: { dayStart: number; dayEnd: number; nightStart: number; nightEnd: number };
  setPlantSchedule: (schedule: { dayStart: number; dayEnd: number; nightStart: number; nightEnd: number }) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  data,
  onFileLoad,
  selectedWeek,
  setSelectedWeek,
  selectedYear,
  setSelectedYear,
  selectedPeriod,
  setSelectedPeriod,
  cropTargets,
  setCropTargets,
  islandCropMapping,
  setIslandCropMapping,
  plantSchedule,
  setPlantSchedule,
  isCollapsed,
  setIsCollapsed,
}) => {
  const [activeTab, setActiveTab] = useState<'setpoints' | 'controls'>('controls');

  const tabs = [
    { id: 'controls' as const, label: 'Controles', icon: Settings },
    { id: 'setpoints' as const, label: 'Setpoints', icon: Settings },
  ];

  // Obtener semanas disponibles
  const availableWeeks = React.useMemo(() => {
    const weeks = new Set<number>();
    data.forEach(d => weeks.add(d.week));
    return Array.from(weeks).sort((a, b) => a - b);
  }, [data]);

  const availableYears = React.useMemo(() => {
    const years = new Set<number>();
    data.forEach(d => years.add(d.year));
    return Array.from(years).sort((a, b) => a - b);
  }, [data]);

  return (
    <div className={`bg-gradient-to-b from-gray-50 to-white border-r border-gray-200 shadow-lg transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-96'
    } h-screen flex flex-col fixed left-0 top-0 z-10`}>
      
      {/* Header con toggle */}
      <div className="p-6 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between mb-4">
          {!isCollapsed && (
            <div>
              <h2 className="text-xl font-bold text-gray-900">Panel de Control</h2>
              <p className="text-sm text-gray-600 mt-1">Configuraciones y análisis</p>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-3 hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-105"
          >
            {isCollapsed ? <ChevronRight className="h-5 w-5 text-gray-600" /> : <ChevronLeft className="h-5 w-5 text-gray-600" />}
          </button>
        </div>

        {/* Tabs - Rediseñados como botones más grandes */}
        {!isCollapsed && (
          <div className="grid grid-cols-2 gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex flex-col items-center gap-2 p-3 rounded-xl font-medium text-sm transition-all duration-200 group
                    ${activeTab === tab.id
                      ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg transform scale-105'
                      : 'bg-gray-100 text-gray-600 hover:text-gray-800 hover:bg-gray-200 hover:scale-105'
                    }
                  `}
                >
                  <Icon className={`h-5 w-5 transition-transform duration-200 ${activeTab === tab.id ? 'scale-110' : 'group-hover:scale-110'}`} />
                  <span className="text-xs font-semibold">{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Content */}
      {!isCollapsed && (
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {activeTab === 'controls' && (
            <div className="space-y-8">
              {/* Status Card */}
              {data.length > 0 && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
                    <h3 className="font-semibold text-green-800">Sistema Activo</h3>
                  </div>
                  <p className="text-sm text-green-700">
                    <strong>{data.length.toLocaleString()}</strong> registros procesados
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    {availableWeeks.length} semanas disponibles para análisis
                  </p>
                </div>
              )}

              {/* Periodo de Análisis */}
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                  Período de Análisis
                </h3>
                <div className="space-y-3">
                  {[
                    { value: 'all', label: '🌅🌙 Todo el día', desc: 'Análisis completo 24h' },
                    { value: 'day', label: '☀️ Solo día', desc: 'Período con luces encendidas' },
                    { value: 'night', label: '🌙 Solo noche', desc: 'Período con luces apagadas' }
                  ].map((period) => (
                    <label key={period.value} className="flex items-start gap-3 cursor-pointer group">
                      <input
                        type="radio"
                        name="period"
                        value={period.value}
                        checked={selectedPeriod === period.value}
                        onChange={(e) => setSelectedPeriod(e.target.value as 'all' | 'day' | 'night')}
                        className="mt-1 h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                          {period.label}
                        </span>
                        <p className="text-xs text-gray-500 mt-1">{period.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Selección Temporal */}
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="h-2 w-2 bg-purple-500 rounded-full"></div>
                  Selección Temporal
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Semana</label>
                    <select
                      value={selectedWeek}
                      onChange={(e) => setSelectedWeek(parseInt(e.target.value))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm transition-all duration-200 hover:border-gray-300"
                    >
                      {availableWeeks.map(week => (
                        <option key={week} value={week}>
                          Semana {week}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Año</label>
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm transition-all duration-200 hover:border-gray-300"
                    >
                      {availableYears.map(year => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Cargar Datos */}
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="h-2 w-2 bg-orange-500 rounded-full"></div>
                  Cargar Datos
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Sube tu archivo CSV con los datos de sensores para comenzar el análisis
                </p>
                <FileUpload onFileLoad={onFileLoad} />
              </div>
            </div>
          )}

          {activeTab === 'setpoints' && (
            <SetpointsPanel
              cropTargets={cropTargets}
              onUpdateTargets={setCropTargets}
              islandCropMapping={islandCropMapping}
              onUpdateMapping={setIslandCropMapping}
              plantSchedule={plantSchedule}
              setPlantSchedule={setPlantSchedule}
            />
          )}
        </div>
      )}

      {/* Collapsed state indicators */}
      {isCollapsed && (
        <div className="flex flex-col items-center py-6 space-y-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setIsCollapsed(false);
                  setActiveTab(tab.id);
                }}
                className={`
                  relative group p-4 rounded-xl transition-all duration-200 transform hover:scale-110
                  ${activeTab === tab.id
                    ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }
                `}
                title={tab.label}
              >
                <Icon className="h-6 w-6" />
                {/* Tooltip */}
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                  {tab.label}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};