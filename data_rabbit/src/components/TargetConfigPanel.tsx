import React, { useState } from 'react';
import { Settings, Save, RotateCcw } from 'lucide-react';
import { CropTargets, IslandTargets, TargetRange } from '../types/data';
import { DEFAULT_CROP_TARGETS, CROP_NAMES, PARAMETER_NAMES, UNITS } from '../utils/constants';

interface TargetConfigPanelProps {
  cropTargets: CropTargets;
  onUpdateTargets: (newTargets: CropTargets) => void;
}

export const TargetConfigPanel: React.FC<TargetConfigPanelProps> = ({
  cropTargets,
  onUpdateTargets
}) => {
  const [editingTargets, setEditingTargets] = useState<CropTargets>(cropTargets);
  const [hasChanges, setHasChanges] = useState(false);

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
        // Para parámetros con día/noche
        const paramTargets = { ...cropTargets[parameter as keyof IslandTargets] as any };
        paramTargets[period] = {
          ...paramTargets[period],
          [field]: value
        };
        (cropTargets as any)[parameter] = paramTargets;
      } else {
        // Para parámetros simples
        const paramTargets = { ...cropTargets[parameter as keyof IslandTargets] as TargetRange };
        paramTargets[field] = value;
        (cropTargets as any)[parameter] = paramTargets;
      }
      
      newTargets[crop] = cropTargets;
      return newTargets;
    });
    setHasChanges(true);
  };

  const handleSave = () => {
    onUpdateTargets(editingTargets);
    setHasChanges(false);
  };

  const handleReset = () => {
    setEditingTargets(DEFAULT_CROP_TARGETS);
    setHasChanges(true);
  };

  const renderParameterConfig = (
    crop: keyof CropTargets,
    parameter: string,
    hasDayNight: boolean = false
  ) => {
    const targets = editingTargets[crop][parameter as keyof IslandTargets] as any;
    const unit = UNITS[parameter as keyof typeof UNITS];

    // Verificar si targets existe antes de continuar
    if (!targets) {
      console.error(`No targets found for crop: ${crop}, parameter: ${parameter}`);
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
                  <label className="block text-xs text-gray-500 mb-1">Mínimo</label>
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
                  <label className="block text-xs text-gray-500 mb-1">Máximo</label>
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
                  <label className="block text-xs text-gray-500 mb-1">Mínimo</label>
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
                  <label className="block text-xs text-gray-500 mb-1">Máximo</label>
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
              <label className="block text-xs text-gray-500 mb-1">Mínimo</label>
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
              <label className="block text-xs text-gray-500 mb-1">Máximo</label>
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
    <div className="card mt-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Settings className="h-6 w-6 text-primary-600" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Configuración de Rangos Óptimos
            </h3>
            <p className="text-sm text-gray-600">
              Ajusta los rangos objetivo para cada tipo de cultivo
            </p>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={handleReset}
            className="flex items-center space-x-2 px-3 py-2 text-sm bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restablecer</span>
          </button>
          
          {hasChanges && (
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 btn-primary text-sm"
            >
              <Save className="h-4 w-4" />
              <span>Guardar Cambios</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {Object.entries(CROP_NAMES).map(([cropKey, cropName]) => (
          <div key={cropKey} className="space-y-4">
            <h4 className="text-md font-semibold text-gray-900 border-b border-gray-200 pb-2">
              {cropName}
            </h4>
            
            <div className="space-y-4">
              {renderParameterConfig(cropKey as keyof CropTargets, 'temperature', true)}
              {renderParameterConfig(cropKey as keyof CropTargets, 'humidity', true)}
              {renderParameterConfig(cropKey as keyof CropTargets, 'vpd')}
              {renderParameterConfig(cropKey as keyof CropTargets, 'pH')}
              {renderParameterConfig(cropKey as keyof CropTargets, 'ec')}
              {cropKey === 'lechuga' && renderParameterConfig(cropKey as keyof CropTargets, 'co2')}
            </div>
          </div>
        ))}
      </div>

      {hasChanges && (
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            <span className="font-medium">Cambios pendientes:</span> Tienes modificaciones sin guardar. 
            Haz clic en "Guardar Cambios" para aplicar los nuevos rangos a todos los análisis.
          </p>
        </div>
      )}
    </div>
  );
};