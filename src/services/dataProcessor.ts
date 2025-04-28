import { SystemData, SensorData } from '../types/data';

export class DataProcessor {
  private static parseCSVLine(line: string): string[] {
    return line.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''));
  }

  private static parseNumber(value: string): number | null {
    const num = parseFloat(value);
    return isNaN(num) ? null : num;
  }

  static processCSV(csvContent: string): SystemData {
    const lines = csvContent.split('\n');
    const headers = this.parseCSVLine(lines[0]);
    const systemData: SystemData = {
      'Parcela 2': {},
      'Almácigo': {}
    };

    // Procesar cada línea de datos
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      
      const row = this.parseCSVLine(lines[i]);
      const time = row[0];
      
      // Determinar si es Parcela 2 o Almácigo basado en los índices de las columnas
      const isParcela2 = row[1] !== ''; // Si hay datos en la columna de temperatura superior de I1
      const section = isParcela2 ? 'Parcela 2' : 'Almácigo';
      
      // Crear un objeto con todos los valores de la fila
      const rowData: { [key: string]: number | null } = {};
      headers.forEach((header, index) => {
        if (index > 0) { // Skip the Time column
          rowData[header] = this.parseNumber(row[index]);
        }
      });

      // Agregar los datos a la sección correspondiente
      if (!systemData[section][time]) {
        systemData[section][time] = [];
      }
      systemData[section][time].push({
        time,
        ...rowData
      });
    }

    return systemData;
  }
} 