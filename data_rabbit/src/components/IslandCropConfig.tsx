import React, { useState } from 'react';
import { Sprout, Save, RotateCcw } from 'lucide-react';
import { ISLAND_NAMES, CROP_NAMES } from '../utils/constants';
import { IslandCropMapping } from '../types/data';

interface IslandCropConfigProps {
  currentMapping: IslandCropMapping;
  onUpdateMapping: (newMapping: IslandCropMapping) => void;
}

export const IslandCropConfig: React.FC<IslandCropConfigProps> = ({
  currentMapping,
  onUpdateMapping
}) => {
  const [editingMapping, setEditingMapping] = useState<IslandCropMapping>(currentMapping);
  const [hasChanges, setHasChanges] = useState(false);

  const handleCropChange = (island: string, crop: 'lechuga' | 'albahaca') => {
    setEditingMapping(prev => ({
      ...prev,
      [island]: crop
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    onUpdateMapping(editingMapping);
    setHasChanges(false);
  };

  const handleReset = () => {
    const defaultMapping: IslandCropMapping = {
      i1: 'lechuga',
      i2: 'lechuga', 
      i3: 'lechuga',
      i4: 'albahaca',
      i5: 'albahaca',
      i6: 'albahaca'
    };
    setEditingMapping(defaultMapping);
    setHasChanges(true);
  };

  return (
    <div className="card mt-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Sprout className="h-6 w-6 text-green-600" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Configuración de Cultivos por Isla
            </h3>
            <p className="text-sm text-gray-600">
              Asigna qué cultivo está creciendo en cada isla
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(ISLAND_NAMES).map(([islandKey, islandName]) => (
          <div key={islandKey} className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-3">
              {islandName}
            </h4>
            
            <div className="space-y-2">
              {Object.entries(CROP_NAMES).map(([cropKey, cropName]) => (
                <label key={cropKey} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name={`crop-${islandKey}`}
                    value={cropKey}
                    checked={editingMapping[islandKey as keyof IslandCropMapping] === cropKey}
                    onChange={() => handleCropChange(islandKey, cropKey as 'lechuga' | 'albahaca')}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    {cropName}
                  </span>
                  <div className={`w-3 h-3 rounded-full ${
                    cropKey === 'lechuga' ? 'bg-green-400' : 'bg-purple-400'
                  }`} />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {hasChanges && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <span className="font-medium">Cambios pendientes:</span> Los rangos óptimos se actualizarán 
            automáticamente según el cultivo asignado a cada isla.
          </p>
        </div>
      )}
    </div>
  );
};