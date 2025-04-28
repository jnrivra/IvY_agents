import React, { useState } from 'react';
import { SystemData, SensorData } from '../types/data';
import { Tabs } from './Tabs';

interface DataTableProps {
  data: SystemData;
}

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
  const [activeSection, setActiveSection] = useState<string>(Object.keys(data)[0]);

  const formatTime = (time: string) => {
    return new Date(time).toLocaleString();
  };

  const formatValue = (value: number | null) => {
    if (value === null) return '-';
    return value.toFixed(2);
  };

  const renderTable = (sectionData: { [time: string]: SensorData[] }) => {
    // Obtener todas las columnas únicas
    const allColumns = new Set<string>();
    Object.values(sectionData).forEach(sensors => {
      sensors.forEach(sensor => {
        Object.keys(sensor).forEach(key => {
          if (key !== 'time') {
            allColumns.add(key);
          }
        });
      });
    });

    // Ordenar los tiempos
    const sortedTimes = Object.keys(sectionData).sort();

    return (
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Tiempo</th>
              {Array.from(allColumns).sort().map(column => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedTimes.map(time => {
              const sensors = sectionData[time];
              return sensors.map(sensor => (
                <tr key={`${time}-${sensor.time}`}>
                  <td>{formatTime(sensor.time)}</td>
                  {Array.from(allColumns).sort().map(column => (
                    <td key={column}>{formatValue(sensor[column] as number | null)}</td>
                  ))}
                </tr>
              ));
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="data-tables">
      <div className="section-tabs">
        <Tabs
          tabs={Object.keys(data)}
          activeTab={activeSection}
          onTabChange={setActiveSection}
        />
      </div>
      <div className="island-table">
        <h3>{activeSection}</h3>
        {renderTable(data[activeSection])}
      </div>
    </div>
  );
}; 