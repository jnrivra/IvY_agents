import React, { useState } from 'react';
import { Settings, RotateCcw, ChevronDown, ChevronRight, Clock, Target, Sprout } from 'lucide-react';
import { CropTargets, IslandCropMapping, TargetRange } from '../types/data';
import { DEFAULT_CROP_TARGETS, CROP_NAMES, PARAMETER_NAMES, UNITS, ISLAND_NAMES } from '../utils/constants';

interface SetpointsPanelProps {
  cropTargets: CropTargets;
  onUpdateTargets: (newTargets: CropTargets) => void;
  islandCropMapping: IslandCropMapping;
  onUpdateMapping: (newMapping: IslandCropMapping) => void;
  plantSchedule: { dayStart: number; dayEnd: number; nightStart: number; nightEnd: number };
  setPlantSchedule: (schedule: { dayStart: number; dayEnd: number; nightStart: number; nightEnd: number }) => void;
}

interface CollapsibleSectionProps {
  title: string;
  icon: React.ComponentType<any>;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  icon: Icon,
  isExpanded,
  onToggle,
  children
}) => (
  <div className="border border-gray-200 rounded-lg">
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors rounded-t-lg"
    >
      <div className="flex items-center space-x-3">
        <Icon className="h-5 w-5 text-primary-600" />
        <span className="font-medium text-gray-900">{title}</span>
      </div>
      {isExpanded ? (
        <ChevronDown className="h-5 w-5 text-gray-500" />
      ) : (
        <ChevronRight className="h-5 w-5 text-gray-500" />
      )}
    </button>
    {isExpanded && (
      <div className="p-4 border-t border-gray-200">
        {children}
      </div>
    )}
  </div>
);

export const SetpointsPanel: React.FC<SetpointsPanelProps> = ({
  cropTargets,
  onUpdateTargets,
  islandCropMapping,
  onUpdateMapping,
  plantSchedule,
  setPlantSchedule
}) => {
  const [editingTargets, setEditingTargets] = useState<CropTargets>(cropTargets);
  const [editingMapping, setEditingMapping] = useState<IslandCropMapping>(islandCropMapping);
  const [editingSchedule, setEditingSchedule] = useState(plantSchedule);
  
  // Collapsible sections state
  const [expandedSections, setExpandedSections] = useState({
    schedule: true,
    targets: false,
    crops: false
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Schedule handlers
  const handleScheduleReset = () => {
    const defaultSchedule = {
      dayStart: 23,
      dayEnd: 17,
      nightStart: 17,
      nightEnd: 23
    };
    setEditingSchedule(defaultSchedule);
    setPlantSchedule(defaultSchedule);
  };

  // Target handlers
  const handleRangeChange = (
    crop: keyof CropTargets,
    parameter: string,
    period: string | null,
    field: 'min' | 'max',
    value: number
  ) => {
    setEditingTargets(prev => {
      const newTargets = { ...prev };
      const cropTargets = { ...newTargets[crop] };
      
      if (period) {
        const paramTargets = { ...(cropTargets as any)[parameter] };
        paramTargets[period] = {
          ...paramTargets[period],
          [field]: value
        };
        (cropTargets as any)[parameter] = paramTargets;
      } else {
        const paramTargets = { ...(cropTargets as any)[parameter] as TargetRange };
        paramTargets[field] = value;
        (cropTargets as any)[parameter] = paramTargets;
      }
      
      newTargets[crop] = cropTargets;
      
      // Auto-save
      onUpdateTargets(newTargets);
      
      return newTargets;
    });
  };

  const handleTargetsReset = () => {
    setEditingTargets(DEFAULT_CROP_TARGETS);
    onUpdateTargets(DEFAULT_CROP_TARGETS);
  };

  // Crop mapping handlers
  const handleCropChange = (island: string, crop: 'lechuga' | 'albahaca') => {
    const newMapping = {
      ...editingMapping,
      [island]: crop
    };
    setEditingMapping(newMapping);
    onUpdateMapping(newMapping); // Auto-save
  };

  const handleMappingReset = () => {
    const defaultMapping: IslandCropMapping = {
      i1: 'lechuga',
      i2: 'lechuga', 
      i3: 'lechuga',
      i4: 'albahaca',
      i5: 'albahaca',
      i6: 'albahaca'
    };
    setEditingMapping(defaultMapping);
    onUpdateMapping(defaultMapping);
  };

  const renderParameterConfig = (
    crop: keyof CropTargets,
    parameter: string,
    hasDayNight: boolean = false
  ) => {
    const cropTargets = editingTargets[crop];
    const targets = (cropTargets as any)[parameter];
    const unit = UNITS[parameter as keyof typeof UNITS];

    if (!targets) {
      return null;
    }

    return (
      <div key={parameter} className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-3">
          {PARAMETER_NAMES[parameter as keyof typeof PARAMETER_NAMES]}
        </h4>
        
        {hasDayNight ? (
          <div className="space-y-3">
            {/* Día */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Día
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Min</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      step="0.1"
                      value={targets.day.min}
                      onChange={(e) => handleRangeChange(
                        crop, parameter, 'day', 'min', parseFloat(e.target.value)
                      )}
                      className="input-field text-sm"
                    />
                    <span className="text-xs text-gray-500">{unit}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Max</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      step="0.1"
                      value={targets.day.max}
                      onChange={(e) => handleRangeChange(
                        crop, parameter, 'day', 'max', parseFloat(e.target.value)
                      )}
                      className="input-field text-sm"
                    />
                    <span className="text-xs text-gray-500">{unit}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Noche */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Noche
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Min</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      step="0.1"
                      value={targets.night.min}
                      onChange={(e) => handleRangeChange(
                        crop, parameter, 'night', 'min', parseFloat(e.target.value)
                      )}
                      className="input-field text-sm"
                    />
                    <span className="text-xs text-gray-500">{unit}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Max</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      step="0.1"
                      value={targets.night.max}
                      onChange={(e) => handleRangeChange(
                        crop, parameter, 'night', 'max', parseFloat(e.target.value)
                      )}
                      className="input-field text-sm"
                    />
                    <span className="text-xs text-gray-500">{unit}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Min</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  step="0.01"
                  value={targets.min}
                  onChange={(e) => handleRangeChange(
                    crop, parameter, null, 'min', parseFloat(e.target.value)
                  )}
                  className="input-field text-sm"
                />
                <span className="text-xs text-gray-500">{unit}</span>
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Max</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  step="0.01"
                  value={targets.max}
                  onChange={(e) => handleRangeChange(
                    crop, parameter, null, 'max', parseFloat(e.target.value)
                  )}
                  className="input-field text-sm"
                />
                <span className="text-xs text-gray-500">{unit}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
            <Settings className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Setpoints
            </h3>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {/* Horarios Section */}
        <CollapsibleSection
          title="Horarios de Día/Noche"
          icon={Clock}
          isExpanded={expandedSections.schedule}
          onToggle={() => toggleSection('schedule')}
        >
          <div className="space-y-4">
            {/* Día Planta */}
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                ☀️ Día Planta
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Inicio</label>
                  <select
                    value={editingSchedule.dayStart}
                    onChange={(e) => {
                      const dayStart = parseInt(e.target.value);
                      const newSchedule = {
                        ...editingSchedule,
                        dayStart,
                        nightEnd: dayStart // nightEnd = dayStart
                      };
                      setEditingSchedule(newSchedule);
                      setPlantSchedule(newSchedule); // Auto-save
                    }}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  >
                    {Array.from({length: 24}, (_, i) => (
                      <option key={i} value={i}>{i.toString().padStart(2, '0')}:00</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Fin</label>
                  <select
                    value={editingSchedule.dayEnd}
                    onChange={(e) => {
                      const dayEnd = parseInt(e.target.value);
                      const newSchedule = {
                        ...editingSchedule,
                        dayEnd,
                        nightStart: dayEnd // nightStart = dayEnd
                      };
                      setEditingSchedule(newSchedule);
                      setPlantSchedule(newSchedule); // Auto-save
                    }}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  >
                    {Array.from({length: 24}, (_, i) => (
                      <option key={i} value={i}>{i.toString().padStart(2, '0')}:00</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-600">
                Duración: {editingSchedule.dayStart > editingSchedule.dayEnd 
                  ? (24 - editingSchedule.dayStart + editingSchedule.dayEnd) 
                  : (editingSchedule.dayEnd - editingSchedule.dayStart)} horas
              </div>
            </div>

            {/* Noche Planta */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                🌙 Noche Planta
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Inicio</label>
                  <input
                    type="text"
                    value={`${editingSchedule.nightStart.toString().padStart(2, '0')}:00`}
                    disabled
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100 text-gray-600 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Fin</label>
                  <input
                    type="text"
                    value={`${editingSchedule.nightEnd.toString().padStart(2, '0')}:00`}
                    disabled
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100 text-gray-600 text-sm"
                  />
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-600">
                Duración: {24 - (editingSchedule.dayStart > editingSchedule.dayEnd 
                  ? (24 - editingSchedule.dayStart + editingSchedule.dayEnd) 
                  : (editingSchedule.dayEnd - editingSchedule.dayStart))} horas
              </div>
            </div>

            {/* Resumen */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="font-semibold text-gray-900 mb-2">📊 Resumen Semanal</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-gray-600">Horas Luz/semana:</span>
                  <span className="font-bold ml-1">
                    {(editingSchedule.dayStart > editingSchedule.dayEnd 
                      ? (24 - editingSchedule.dayStart + editingSchedule.dayEnd) 
                      : (editingSchedule.dayEnd - editingSchedule.dayStart)) * 7}h
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Horas Oscuridad/semana:</span>
                  <span className="font-bold ml-1">
                    {(24 - (editingSchedule.dayStart > editingSchedule.dayEnd 
                      ? (24 - editingSchedule.dayStart + editingSchedule.dayEnd) 
                      : (editingSchedule.dayEnd - editingSchedule.dayStart))) * 7}h
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 pt-4 border-t border-gray-200">
              <button
                onClick={handleScheduleReset}
                className="flex items-center space-x-2 px-3 py-2 text-sm bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Restablecer</span>
              </button>
            </div>
          </div>
        </CollapsibleSection>

        {/* Crop Mapping Section - Moved up */}
        <CollapsibleSection
          title="Tipo de Cultivo"
          icon={Sprout}
          isExpanded={expandedSections.crops}
          onToggle={() => toggleSection('crops')}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(ISLAND_NAMES).map(([islandKey, islandName]) => {
                const currentCrop = editingMapping[islandKey as keyof IslandCropMapping];
                return (
                  <div key={islandKey} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 text-center">
                    <div className="text-2xl mb-2">
                      {currentCrop === 'lechuga' ? '🥬' : '🌿'}
                    </div>
                    <div className="text-sm font-semibold text-gray-900 mb-1">
                      {islandName}
                    </div>
                    <div className="text-xs text-gray-600 capitalize mb-3">
                      {CROP_NAMES[currentCrop]}
                    </div>
                    
                    {/* Quick change buttons */}
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleCropChange(islandKey, 'lechuga')}
                        className={`flex-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                          currentCrop === 'lechuga'
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        }`}
                      >
                        🥬
                      </button>
                      <button
                        onClick={() => handleCropChange(islandKey, 'albahaca')}
                        className={`flex-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                          currentCrop === 'albahaca'
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        }`}
                      >
                        🌿
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="flex justify-end space-x-2 pt-4 border-t border-gray-200">
              <button
                onClick={handleMappingReset}
                className="flex items-center space-x-2 px-3 py-2 text-sm bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Restablecer</span>
              </button>
            </div>
          </div>
        </CollapsibleSection>

        {/* Targets Section - Moved to bottom */}
        <CollapsibleSection
          title="Rangos Óptimos"
          icon={Target}
          isExpanded={expandedSections.targets}
          onToggle={() => toggleSection('targets')}
        >
          <div className="space-y-8">
            {/* Lechuga */}
            <div className="space-y-4">
              <h4 className="text-md font-semibold text-gray-900 border-b border-gray-200 pb-2">
                🥬 Lechuga
              </h4>
              
              <div className="space-y-4">
                {renderParameterConfig('lechuga' as keyof CropTargets, 'temperature', true)}
                {renderParameterConfig('lechuga' as keyof CropTargets, 'humidity', true)}
                {renderParameterConfig('lechuga' as keyof CropTargets, 'vpd')}
                {renderParameterConfig('lechuga' as keyof CropTargets, 'pH')}
                {renderParameterConfig('lechuga' as keyof CropTargets, 'ec')}
                {renderParameterConfig('lechuga' as keyof CropTargets, 'co2')}
              </div>
            </div>

            {/* Albahaca */}
            <div className="space-y-4">
              <h4 className="text-md font-semibold text-gray-900 border-b border-gray-200 pb-2">
                🌿 Albahaca
              </h4>
              
              <div className="space-y-4">
                {renderParameterConfig('albahaca' as keyof CropTargets, 'temperature', true)}
                {renderParameterConfig('albahaca' as keyof CropTargets, 'humidity', true)}
                {renderParameterConfig('albahaca' as keyof CropTargets, 'vpd')}
                {renderParameterConfig('albahaca' as keyof CropTargets, 'pH')}
                {renderParameterConfig('albahaca' as keyof CropTargets, 'ec')}
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 pt-4 border-t border-gray-200">
              <button
                onClick={handleTargetsReset}
                className="flex items-center space-x-2 px-3 py-2 text-sm bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Restablecer</span>
              </button>
            </div>
          </div>
        </CollapsibleSection>

      </div>
    </div>
  );
};