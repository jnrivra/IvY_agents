import React, { useCallback } from 'react';
import { DataProcessor } from '../services/dataProcessor';
import { dbService } from '../services/db';

interface FileUploadProps {
  onDataLoaded: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const systemData = DataProcessor.processCSV(text);
      await dbService.saveSystemData(systemData);
      onDataLoaded();
    } catch (error) {
      console.error('Error processing file:', error);
      alert('Error al procesar el archivo. Por favor, verifica el formato.');
    }
  }, [onDataLoaded]);

  return (
    <div className="file-upload">
      <h2>Cargar Datos del Sistema</h2>
      <input
        type="file"
        accept=".csv"
        onChange={handleFileUpload}
        className="file-input"
      />
      <p>Selecciona el archivo CSV con los datos del sistema</p>
    </div>
  );
}; 