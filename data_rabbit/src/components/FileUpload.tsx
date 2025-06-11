import React, { useCallback, useState } from 'react';
import { Upload, FileText, X } from 'lucide-react';

interface FileUploadProps {
  onFileLoad: (data: string, filename: string) => void;
  acceptedTypes?: string;
  maxSize?: number;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFileLoad,
  acceptedTypes = '.csv',
  maxSize = 50 * 1024 * 1024 // 50MB
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validateCSVContent = (content: string): boolean => {
    const lines = content.trim().split('\n');
    if (lines.length < 2) return false;
    
    const header = lines[0];
    const requiredColumns = ['Time', 'I1 Temperatura Promedio', 'I2 Temperatura Promedio'];
    
    return requiredColumns.some(col => header.includes(col));
  };

  const handleFile = useCallback((file: File) => {
    setError(null);

    if (file.size > maxSize) {
      setError(`El archivo es demasiado grande. Máximo ${maxSize / (1024 * 1024)}MB`);
      return;
    }

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Solo se permiten archivos CSV');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        if (!validateCSVContent(content)) {
          setError('El archivo CSV no tiene el formato esperado. Debe contener columnas de temperatura por isla.');
          return;
        }
        onFileLoad(content, file.name);
        setUploadedFile(file.name);
      }
    };
    reader.onerror = () => {
      setError('Error al leer el archivo');
    };
    reader.readAsText(file);
  }, [onFileLoad, maxSize]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const clearFile = () => {
    setUploadedFile(null);
    setError(null);
  };

  return (
    <div className="w-full">
      {!uploadedFile ? (
        <div
          className={`
            border-2 border-dashed rounded-lg p-8 text-center transition-colors
            ${isDragOver 
              ? 'border-primary-500 bg-primary-50' 
              : 'border-gray-300 hover:border-primary-400'
            }
          `}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <Upload className={`mx-auto h-12 w-12 mb-4 ${isDragOver ? 'text-primary-500' : 'text-gray-400'}`} />
          <div className="space-y-2">
            <p className="text-lg font-medium text-gray-900">
              Arrastra tu archivo CSV aquí
            </p>
            <p className="text-sm text-gray-500">
              o haz clic para seleccionar
            </p>
            <div className="mt-4">
              <label className="btn-primary cursor-pointer">
                Seleccionar Archivo
                <input
                  type="file"
                  className="hidden"
                  accept={acceptedTypes}
                  onChange={handleFileInput}
                />
              </label>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Archivos CSV hasta {maxSize / (1024 * 1024)}MB
            </p>
          </div>
        </div>
      ) : (
        <div className="border rounded-lg p-4 bg-green-50 border-green-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FileText className="h-6 w-6 text-green-600" />
              <div>
                <p className="font-medium text-green-900">{uploadedFile}</p>
                <p className="text-sm text-green-600">Archivo cargado exitosamente</p>
              </div>
            </div>
            <button
              onClick={clearFile}
              className="p-1 text-green-600 hover:text-green-800 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
    </div>
  );
};