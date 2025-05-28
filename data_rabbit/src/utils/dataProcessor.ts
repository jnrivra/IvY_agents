import Papa from 'papaparse';
import { startOfWeek, getWeek, getYear, parseISO, format } from 'date-fns';
import { es } from 'date-fns/locale';
import { SensorData, WeeklyAnalysis, AlertStatus, ComparisonData } from '../types/data';
import { ISLAND_TARGETS, DEFAULT_CROP_TARGETS } from './constants';

export function parseCSVData(csvContent: string): SensorData[] {
  const parsed = Papa.parse(csvContent, {
    header: true,
    skipEmptyLines: true,
    transform: (value: string, field: string) => {
      if (field === 'Time') return value;
      return parseFloat(value) || 0;
    }
  });

  return parsed.data.map((row: any) => {
    const timestamp = parseCustomDate(row.Time);
    const { week, year } = calculateWeek(timestamp);
    
    return {
      timestamp,
      week,
      year,
      temperature: {
        i1: row['I1 Temperatura Promedio'],
        i2: row['I2 Temperatura Promedio'],
        i3: row['I3 Temperatura Promedio'],
        i4: row['I4 Temperatura Promedio'],
        i5: row['I5 Temperatura Promedio'],
        i6: row['I6 Temperatura Promedio']
      },
      humidity: {
        i1: row['I1 Humedad Promedio'],
        i2: row['I2 Humedad Promedio'],
        i3: row['I3 Humedad Promedio'],
        i4: row['I4 Humedad Promedio'],
        i5: row['I5 Humedad Promedio'],
        i6: row['I6 Humedad Promedio']
      },
      vpd: {
        i1: row['I1 VPD'],
        i2: row['I2 VPD'],
        i3: row['I3 VPD'],
        i4: row['I4 VPD'],
        i5: row['I5 VPD'],
        i6: row['I6 VPD']
      },
      co2: row['CO2 Promedio'],
      lights: {
        i1: row['I1 Estado Luz'] > 0.5 ? 1 : 0,
        i2: row['I2 Estado Luz'] > 0.5 ? 1 : 0,
        i3: row['I3 Estado Luz'] > 0.5 ? 1 : 0,
        i4: row['I4 Estado Luz'] > 0.5 ? 1 : 0,
        i5: row['I5 Estado Luz'] > 0.5 ? 1 : 0,
        i6: row['I6 Estado Luz'] > 0.5 ? 1 : 0
      }
    };
  }).filter(data => data.timestamp && !isNaN(data.timestamp.getTime()));
}

function parseCustomDate(dateStr: string): Date {
  const parts = dateStr.split(' ');
  if (parts.length !== 2) return new Date();
  
  const [datePart, timePart] = parts;
  const [day, month, year] = datePart.split('-');
  
  return new Date(`20${year}-${month}-${day}T${timePart}`);
}

function calculateWeek(date: Date): { week: number; year: number } {
  const year = getYear(date);
  
  if (year === 2024) {
    const startOfYear = new Date(2024, 0, 1);
    const weekNumber = Math.ceil((date.getTime() - startOfYear.getTime()) / (7 * 24 * 60 * 60 * 1000));
    
    if (date >= new Date(2024, 11, 30)) {
      return { week: 53, year: 2024 };
    }
    
    return { week: Math.max(1, weekNumber), year: 2024 };
  } else if (year === 2025) {
    if (date < new Date(2025, 0, 1)) {
      return { week: 53, year: 2024 };
    }
    
    const startOfWeek1 = new Date(2025, 0, 1);
    const weekNumber = Math.ceil((date.getTime() - startOfWeek1.getTime()) / (7 * 24 * 60 * 60 * 1000)) + 1;
    
    return { week: Math.max(1, weekNumber), year: 2025 };
  }
  
  return { week: getWeek(date), year };
}

export function analyzeWeeklyData(data: SensorData[], targetWeek: number, targetYear: number, customTargets?: any): WeeklyAnalysis | null {
  const weekData = data.filter(d => d.week === targetWeek && d.year === targetYear);
  
  if (weekData.length === 0) return null;

  const islands = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'];
  const analysis: WeeklyAnalysis = {
    week: targetWeek,
    year: targetYear,
    islands: {}
  };

  islands.forEach(island => {
    const islandData = weekData.map(d => ({
      temperature: d.temperature[island as keyof typeof d.temperature],
      humidity: d.humidity[island as keyof typeof d.humidity],
      vpd: d.vpd[island as keyof typeof d.vpd],
      co2: d.co2,
      isDayTime: d.lights[island as keyof typeof d.lights] === 1
    }));

    const targets = customTargets?.islands?.[island] || ISLAND_TARGETS.islands[island];
    
    analysis.islands[island] = {
      temperature: analyzeParameter(islandData, 'temperature', targets.temperature, true),
      humidity: analyzeParameter(islandData, 'humidity', targets.humidity, true),
      vpd: analyzeParameter(islandData, 'vpd', targets.vpd, false),
      co2: island === 'i1' || island === 'i2' ? 
        analyzeParameter(islandData, 'co2', targets.co2!, false) : undefined
    };
  });

  return analysis;
}

function analyzeParameter(
  data: any[], 
  param: string, 
  target: any, 
  hasDayNight: boolean
) {
  const values = data.map(d => d[param]).filter(v => !isNaN(v));
  
  if (values.length === 0) {
    return {
      avg: 0,
      min: 0,
      max: 0,
      outOfRangeHours: 0,
      outOfRangePercentage: 0
    };
  }

  const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
  const min = Math.min(...values);
  const max = Math.max(...values);

  let outOfRange = 0;
  
  if (hasDayNight) {
    outOfRange = data.filter(d => {
      const value = d[param];
      const range = d.isDayTime ? target.day : target.night;
      return value < range.min || value > range.max;
    }).length;
  } else {
    outOfRange = data.filter(d => {
      const value = d[param];
      return value < target.min || value > target.max;
    }).length;
  }

  const outOfRangeHours = (outOfRange * 5) / 60;
  const outOfRangePercentage = (outOfRange / data.length) * 100;

  return {
    avg: Math.round(avg * 100) / 100,
    min: Math.round(min * 100) / 100,
    max: Math.round(max * 100) / 100,
    outOfRangeHours: Math.round(outOfRangeHours * 100) / 100,
    outOfRangePercentage: Math.round(outOfRangePercentage * 100) / 100
  };
}

export function generateAlerts(data: SensorData[]): AlertStatus[] {
  const alerts: AlertStatus[] = [];
  const recentData = data.slice(-12);

  recentData.forEach(reading => {
    Object.keys(ISLAND_TARGETS.islands).forEach(island => {
      const targets = ISLAND_TARGETS.islands[island];
      const islandKey = island as keyof SensorData['temperature'];
      const isDayTime = reading.lights[islandKey] === 1;

      const temp = reading.temperature[islandKey];
      const humidity = reading.humidity[islandKey];
      const vpd = reading.vpd[islandKey];

      const tempRange = isDayTime ? targets.temperature.day : targets.temperature.night;
      const humidityRange = isDayTime ? targets.humidity.day : targets.humidity.night;

      if (temp < tempRange.min || temp > tempRange.max) {
        alerts.push({
          island,
          parameter: 'temperature',
          status: getAlertSeverity(temp, tempRange),
          currentValue: temp,
          targetRange: tempRange,
          isDayTime,
          timestamp: reading.timestamp
        });
      }

      if (humidity < humidityRange.min || humidity > humidityRange.max) {
        alerts.push({
          island,
          parameter: 'humidity',
          status: getAlertSeverity(humidity, humidityRange),
          currentValue: humidity,
          targetRange: humidityRange,
          isDayTime,
          timestamp: reading.timestamp
        });
      }

      if (vpd < targets.vpd.min || vpd > targets.vpd.max) {
        alerts.push({
          island,
          parameter: 'vpd',
          status: getAlertSeverity(vpd, targets.vpd),
          currentValue: vpd,
          targetRange: targets.vpd,
          isDayTime,
          timestamp: reading.timestamp
        });
      }

      if (targets.co2 && isDayTime && (reading.co2 < targets.co2.min || reading.co2 > targets.co2.max)) {
        alerts.push({
          island,
          parameter: 'co2',
          status: getAlertSeverity(reading.co2, targets.co2),
          currentValue: reading.co2,
          targetRange: targets.co2,
          isDayTime,
          timestamp: reading.timestamp
        });
      }
    });
  });

  return alerts;
}

function getAlertSeverity(value: number, range: { min: number; max: number }): 'warning' | 'critical' {
  const deviation = Math.max(
    (range.min - value) / range.min,
    (value - range.max) / range.max
  );
  
  return deviation > 0.1 ? 'critical' : 'warning';
}

export function compareWeeks(
  data: SensorData[],
  week1: number,
  year1: number,
  week2: number,
  year2: number,
  parameter: string,
  island: string
): ComparisonData | null {
  const data1 = data.filter(d => d.week === week1 && d.year === year1);
  const data2 = data.filter(d => d.week === week2 && d.year === year2);

  if (data1.length === 0 || data2.length === 0) return null;

  const getValue = (dataset: SensorData[]) => {
    const values = dataset.map(d => {
      switch (parameter) {
        case 'temperature':
          return d.temperature[island as keyof typeof d.temperature];
        case 'humidity':
          return d.humidity[island as keyof typeof d.humidity];
        case 'vpd':
          return d.vpd[island as keyof typeof d.vpd];
        case 'co2':
          return d.co2;
        default:
          return 0;
      }
    }).filter(v => !isNaN(v));
    
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  };

  const value1 = getValue(data1);
  const value2 = getValue(data2);
  const difference = value2 - value1;
  const percentageChange = value1 !== 0 ? (difference / value1) * 100 : 0;

  return {
    parameter,
    island,
    week1: { week: week1, year: year1, value: Math.round(value1 * 100) / 100 },
    week2: { week: week2, year: year2, value: Math.round(value2 * 100) / 100 },
    difference: Math.round(difference * 100) / 100,
    percentageChange: Math.round(percentageChange * 100) / 100
  };
}