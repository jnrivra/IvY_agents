import React, { useState, useEffect } from 'react';
import { SystemConfig, OptimalRanges } from '../types/data';
import { dbService } from '../services/db';

const defaultConfig: SystemConfig = {
  parcela2: {
    day: {
      temperature: { min: 22.0, max: 23.7 },
      humidity: { min: 60, max: 68 },
      co2: { min: 950, max: 1050 },
      ph: { min: 6.0, max: 6.9 },
      ec: { min: 1.42, max: 1.55 },
      vpd: { min: 0.85, max: 1.2 }
    },
    night: {
      temperature: { min: 18.7, max: 20.0 },
      humidity: { min: 65, max: 74 },
      co2: { min: 0, max: 0 },
      ph: { min: 6.0, max: 6.9 },
      ec: { min: 1.42, max: 1.5 },
      vpd: { min: 0.85, max: 1.2 }
    }
  },
  almacigo: {
    day: {
      temperature: { min: 22.5, max: 23.5 },
      humidity: { min: 60, max: 72 },
      co2: { min: 750, max: 850 },
      ph: { min: 6.0, max: 6.9 },
      ec: { min: 1.42, max: 1.5 },
      vpd: { min: 0.85, max: 1.2 }
    },
    night: {
      temperature: { min: 18.7, max: 20.0 },
      humidity: { min: 65, max: 74 },
      co2: { min: 0, max: 0 },
      ph: { min: 6.0, max: 6.9 },
      ec: { min: 1.42, max: 1.5 },
      vpd: { min: 0.85, max: 1.2 }
    }
  }
};

export const TargetsConfig: React.FC = () => {
  const [config, setConfig] = useState<SystemConfig>(defaultConfig);
  const [activeSpace, setActiveSpace] = useState<'parcela2' | 'almacigo'>('parcela2');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const savedConfig = await dbService.getConfig();
        if (savedConfig) {
          setConfig(savedConfig);
        }
      } catch (error) {
        console.error('Error loading config:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadConfig();
  }, []);

  const handleRangeChange = (
    space: 'parcela2' | 'almacigo',
    period: 'day' | 'night',
    parameter: keyof OptimalRanges,
    bound: 'min' | 'max',
    value: number
  ) => {
    setConfig(prev => ({
      ...prev,
      [space]: {
        ...prev[space],
        [period]: {
          ...prev[space][period],
          [parameter]: {
            ...prev[space][period][parameter],
            [bound]: value
          }
        }
      }
    }));
  };

  const handleSave = async () => {
    try {
      await dbService.saveConfig(config);
      alert('Configuración guardada exitosamente');
    } catch (error) {
      console.error('Error saving config:', error);
      alert('Error al guardar la configuración');
    }
  };

  const handleReset = (space: 'parcela2' | 'almacigo') => {
    setConfig(prev => ({
      ...prev,
      [space]: defaultConfig[space]
    }));
  };

  const renderRangeInput = (
    space: 'parcela2' | 'almacigo',
    period: 'day' | 'night',
    parameter: keyof OptimalRanges,
    label: string,
    unit: string
  ) => {
    const value = config[space]?.[period]?.[parameter];
    if (!value) return null;

    return (
      <div className="range-input">
        <label>{label} ({unit})</label>
        <div className="range-values">
          <input
            type="number"
            value={value.min}
            onChange={(e) => handleRangeChange(space, period, parameter, 'min', parseFloat(e.target.value))}
            step="0.1"
          />
          <span>a</span>
          <input
            type="number"
            value={value.max}
            onChange={(e) => handleRangeChange(space, period, parameter, 'max', parseFloat(e.target.value))}
            step="0.1"
          />
        </div>
      </div>
    );
  };

  const renderSpaceConfig = (space: 'parcela2' | 'almacigo', title: string) => (
    <div className={`config-section ${activeSpace === space ? 'active' : 'hidden'}`}>
      <h3>{title}</h3>
      <div className="period-section">
        <h4>Día (Luces Encendidas)</h4>
        {renderRangeInput(space, 'day', 'temperature', 'Temperatura', '°C')}
        {renderRangeInput(space, 'day', 'humidity', 'Humedad', '%')}
        {renderRangeInput(space, 'day', 'co2', 'CO2', 'ppm')}
        {renderRangeInput(space, 'day', 'ph', 'pH', '')}
        {renderRangeInput(space, 'day', 'ec', 'EC', 'mS/cm')}
        {renderRangeInput(space, 'day', 'vpd', 'VPD', 'kPa')}
      </div>

      <div className="period-section">
        <h4>Noche (Luces Apagadas)</h4>
        {renderRangeInput(space, 'night', 'temperature', 'Temperatura', '°C')}
        {renderRangeInput(space, 'night', 'humidity', 'Humedad', '%')}
        {renderRangeInput(space, 'night', 'co2', 'CO2', 'ppm')}
        {renderRangeInput(space, 'night', 'ph', 'pH', '')}
        {renderRangeInput(space, 'night', 'ec', 'EC', 'mS/cm')}
        {renderRangeInput(space, 'night', 'vpd', 'VPD', 'kPa')}
      </div>

      <div className="config-actions">
        <button onClick={() => handleReset(space)} className="reset-button">
          Cargar Predeterminados
        </button>
      </div>
    </div>
  );

  if (isLoading) {
    return <div>Cargando configuración...</div>;
  }

  return (
    <div className="targets-config">
      <h2>Configuración de Targets Ambientales</h2>
      
      <div className="space-tabs">
        <button
          className={`space-tab ${activeSpace === 'parcela2' ? 'active' : ''}`}
          onClick={() => setActiveSpace('parcela2')}
        >
          Parcela 2
        </button>
        <button
          className={`space-tab ${activeSpace === 'almacigo' ? 'active' : ''}`}
          onClick={() => setActiveSpace('almacigo')}
        >
          Almácigo
        </button>
      </div>

      {renderSpaceConfig('parcela2', 'Parcela 2')}
      {renderSpaceConfig('almacigo', 'Almácigo')}

      <div className="config-actions">
        <button onClick={handleSave} className="save-button">
          Guardar Configuración
        </button>
      </div>
    </div>
  );
}; 