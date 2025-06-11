
import Papa from 'papaparse';
import { SensorData, WeeklyAnalysis, AlertStatus, ComparisonData, LightAnalysis } from '../types/data';
import { ISLAND_TARGETS } from './constants';

interface PlantSchedule {
  dayStart: number;
  dayEnd: number;
  nightStart: number;
  nightEnd: number;
}

function isDayTimeBySchedule(timestamp: Date, schedule: PlantSchedule): boolean {
  const hour = timestamp.getHours();
  const { dayStart, dayEnd } = schedule;
  
  // Handle case where day period crosses midnight (e.g., 22:00 to 6:00)
  if (dayStart > dayEnd) {
    return hour >= dayStart || hour < dayEnd;
  }
  // Normal case where day period is within same day (e.g., 6:00 to 18:00)
  return hour >= dayStart && hour < dayEnd;
}

export function parseCSVData(csvContent: string): SensorData[] {
  const parsed = Papa.parse(csvContent, {
    header: true,
    skipEmptyLines: false, // No saltar líneas vacías por si acaso
    dynamicTyping: false, // No convertir tipos automáticamente
    transform: (value: string, field: string) => {
      if (field === 'Time') return value.trim();
      return value.trim(); // Solo hacer trim, no convertir a número aquí
    }
  });

  console.log(`📊 Total rows parsed by Papa Parse: ${parsed.data.length}`);
  
  // Debug: verificar primeros registros de semana 20
  const week20Rows = parsed.data.filter((row: any) => parseInt(row['Week Number']) === 20);
  console.log(`📊 Week 20 rows found: ${week20Rows.length}`);
  if (week20Rows.length > 0) {
    console.log('First 5 Week 20 entries:', week20Rows.slice(0, 5).map((row: any) => row.Time));
  }

  return parsed.data.map((row: any, index: number) => {
    const timestamp = parseCustomDate(row.Time);
    
    // Usar la columna "Week Number" del CSV en lugar de calcular manualmente
    const week = parseInt(row['Week Number']) || 1;
    const year = timestamp.getFullYear();
    
    // Debug para la semana 20
    if (week === 20 && index < 10) {
      console.log(`Row ${index}: Time="${row.Time}", Parsed=${timestamp.toISOString()}, Week=${week}`);
    }
    
    return {
      timestamp,
      week,
      year,
      temperature: {
        i1: parseFloat(row['I1 Temperatura Promedio']) || 0,
        i2: parseFloat(row['I2 Temperatura Promedio']) || 0,
        i3: parseFloat(row['I3 Temperatura Promedio']) || 0,
        i4: parseFloat(row['I4 Temperatura Promedio']) || 0,
        i5: parseFloat(row['I5 Temperatura Promedio']) || 0,
        i6: parseFloat(row['I6 Temperatura Promedio']) || 0
      },
      humidity: {
        i1: parseFloat(row['I1 Humedad Promedio']) || 0,
        i2: parseFloat(row['I2 Humedad Promedio']) || 0,
        i3: parseFloat(row['I3 Humedad Promedio']) || 0,
        i4: parseFloat(row['I4 Humedad Promedio']) || 0,
        i5: parseFloat(row['I5 Humedad Promedio']) || 0,
        i6: parseFloat(row['I6 Humedad Promedio']) || 0
      },
      vpd: {
        i1: parseFloat(row['I1 VPD']) || 0,
        i2: parseFloat(row['I2 VPD']) || 0,
        i3: parseFloat(row['I3 VPD']) || 0,
        i4: parseFloat(row['I4 VPD']) || 0,
        i5: parseFloat(row['I5 VPD']) || 0,
        i6: parseFloat(row['I6 VPD']) || 0
      },
      co2: parseFloat(row['CO2 Promedio']) || 0,
      lights: {
        i1: parseFloat(row['I1 Estado Luz']) > 0.5 ? 1 : 0,
        i2: parseFloat(row['I2 Estado Luz']) > 0.5 ? 1 : 0,
        i3: parseFloat(row['I3 Estado Luz']) > 0.5 ? 1 : 0,
        i4: parseFloat(row['I4 Estado Luz']) > 0.5 ? 1 : 0,
        i5: parseFloat(row['I5 Estado Luz']) > 0.5 ? 1 : 0,
        i6: parseFloat(row['I6 Estado Luz']) > 0.5 ? 1 : 0
      }
    };
  }).filter(data => data.timestamp && !isNaN(data.timestamp.getTime()));
}

function parseCustomDate(dateStr: string): Date {
  const parts = dateStr.split(' ');
  if (parts.length !== 2) return new Date();
  
  const [datePart, timePart] = parts;
  const [day, month, year] = datePart.split('-');
  
  // Formato: dd-mm-yy h:mm -> yyyy-mm-ddTh:mm
  const fullYear = `20${year}`;
  const paddedMonth = month.padStart(2, '0');
  const paddedDay = day.padStart(2, '0');
  
  // Asegurar que el tiempo tenga formato HH:MM para las horas de una sola cifra
  const paddedTime = timePart.includes(':') ? 
    timePart.split(':').map(part => part.padStart(2, '0')).join(':') : 
    timePart.padStart(2, '0') + ':00';
  
  return new Date(`${fullYear}-${paddedMonth}-${paddedDay}T${paddedTime}`);
}

// Ya no necesitamos calculateWeek - usamos la columna "Week Number" del CSV

export function analyzeWeeklyData(data: SensorData[], targetWeek: number, targetYear: number, customTargets?: any, plantSchedule?: PlantSchedule, selectedPeriod: 'all' | 'day' | 'night' = 'all'): WeeklyAnalysis | null {
  const weekData = data.filter(d => d.week === targetWeek && d.year === targetYear);
  
  if (weekData.length === 0) return null;

  const islands = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'];
  const analysis: WeeklyAnalysis = {
    week: targetWeek,
    year: targetYear,
    islands: {}
  };

  islands.forEach(island => {
    const allData = weekData.map(d => ({
      temperature: d.temperature[island as keyof typeof d.temperature],
      humidity: d.humidity[island as keyof typeof d.humidity],
      vpd: d.vpd[island as keyof typeof d.vpd],
      co2: d.co2,
      isDayTime: plantSchedule ? isDayTimeBySchedule(d.timestamp, plantSchedule) : d.lights[island as keyof typeof d.lights] === 1
    }));

    // Filtrar según el período seleccionado
    const islandData = allData.filter(reading => {
      if (selectedPeriod === 'day') return reading.isDayTime;
      if (selectedPeriod === 'night') return !reading.isDayTime;
      return true; // 'all' - incluir todos los datos
    });

    // Debug log solo para la primera isla
    if (island === 'i1') {
      const uniqueHours = Array.from(new Set(weekData.map(d => d.timestamp.getHours()))).sort((a, b) => a - b);
      
      console.log('=== ANÁLISIS DE HORARIOS DE TUS DATOS CSV ===');
      console.log('Todas las horas presentes en tus datos:', uniqueHours);
      console.log('Horarios configurados actualmente:', plantSchedule);
      console.log('Período seleccionado:', selectedPeriod);
      console.log('Registros por período:');
      console.log('- Día:', allData.filter(d => d.isDayTime).length);
      console.log('- Noche:', allData.filter(d => !d.isDayTime).length);
      console.log('- Total original:', allData.length);
      console.log('- Después del filtro:', islandData.length);
      
      // Verificar si hay datos después del filtro
      if (islandData.length === 0) {
        console.log('⚠️ PROBLEMA: No hay datos después del filtro para el período:', selectedPeriod);
        console.log('Verificando lógica de filtrado...');
        if (selectedPeriod === 'day') {
          console.log('Buscando registros con isDayTime = true');
        } else if (selectedPeriod === 'night') {
          console.log('Buscando registros con isDayTime = false');
        }
      }
    }

    // Verificar si tenemos datos después del filtro
    if (islandData.length === 0) {
      console.log(`⚠️ No hay datos para la isla ${island} en el período ${selectedPeriod}`);
      // Devolver valores por defecto en lugar de undefined
      analysis.islands[island] = {
        temperature: {
          avg: 0,
          min: 0,
          max: 0,
          outOfRangeHours: 0,
          outOfRangePercentage: 0
        },
        humidity: {
          avg: 0,
          min: 0,
          max: 0,
          outOfRangeHours: 0,
          outOfRangePercentage: 0
        },
        vpd: {
          avg: 0,
          min: 0,
          max: 0,
          outOfRangeHours: 0,
          outOfRangePercentage: 0
        },
        co2: {
          avg: 0,
          min: 0,
          max: 0,
          outOfRangeHours: 0,
          outOfRangePercentage: 0
        }
      };
      return;
    }

    const targets = customTargets?.islands?.[island] || ISLAND_TARGETS.islands[island];
    
    // Ajustar targets según el período seleccionado
    const getTargetForPeriod = (target: any) => {
      if (selectedPeriod === 'day' && target.day) return target.day;
      if (selectedPeriod === 'night' && target.night) return target.night;
      if (selectedPeriod === 'all') return target; // Para 'all', usar el target completo
      return target; // Fallback para targets sin día/noche
    };

    // Para el análisis de parámetros, necesitamos determinar si usar lógica día/noche
    const shouldUseDayNightLogic = (param: string) => {
      const target = targets[param];
      return selectedPeriod === 'all' && target && 'day' in target && 'night' in target;
    };

    analysis.islands[island] = {
      temperature: analyzeParameter(
        islandData, 
        'temperature', 
        getTargetForPeriod(targets.temperature),
        shouldUseDayNightLogic('temperature')
      ),
      humidity: analyzeParameter(
        islandData, 
        'humidity', 
        getTargetForPeriod(targets.humidity),
        shouldUseDayNightLogic('humidity')
      ),
      vpd: analyzeParameter(
        islandData, 
        'vpd', 
        getTargetForPeriod(targets.vpd),
        shouldUseDayNightLogic('vpd')
      ),
      co2: targets.co2 ? 
        analyzeParameter(islandData, 'co2', targets.co2, false) : undefined,
      lightAnalysis: analyzeLightHours(weekData, island, plantSchedule)
    };
  });

  return analysis;
}

function analyzeLightHours(
  weekData: SensorData[], 
  island: string,
  plantSchedule?: PlantSchedule
): LightAnalysis {
  // Calcular las horas target basadas en el plantSchedule
  let targetDayHours: number;
  let targetNightHours: number;

  if (plantSchedule) {
    // Calcular duración del día basada en el schedule
    if (plantSchedule.dayStart > plantSchedule.dayEnd) {
      // El día cruza medianoche (ej: 23:00 a 17:00)
      targetDayHours = (24 - plantSchedule.dayStart + plantSchedule.dayEnd) * 7; // Por semana
    } else {
      // El día es dentro del mismo día (ej: 6:00 a 18:00)
      targetDayHours = (plantSchedule.dayEnd - plantSchedule.dayStart) * 7; // Por semana
    }
    targetNightHours = (24 * 7) - targetDayHours; // 168 horas totales en una semana
  } else {
    // Valores por defecto si no hay schedule
    targetDayHours = 126; // 18 horas por día * 7 días
    targetNightHours = 42;  // 6 horas por día * 7 días
  }

  // Extraer los valores de luz para esta isla específica
  const lightData = weekData.map(d => {
    const islandKey = island as keyof typeof d.lights;
    return d.lights[islandKey];
  }).filter(v => v !== undefined && v !== null);

  if (lightData.length === 0) {
    console.log(`⚠️ No hay datos de luz para la isla ${island}`);
    return {
      actualDayHours: 0,
      actualNightHours: 0,
      targetDayHours,
      targetNightHours,
      dayHoursDifference: -targetDayHours,
      nightHoursDifference: -targetNightHours,
      lightCycleAccuracy: 0
    };
  }

  // Contar las horas reales de luz ON y OFF
  const totalReadings = lightData.length;
  const lightOnReadings = lightData.filter(light => light === 1).length;
  const lightOffReadings = lightData.filter(light => light === 0).length;

  console.log(`Isla ${island}: Total readings: ${totalReadings}, ON: ${lightOnReadings}, OFF: ${lightOffReadings}`);

  // Convertir lecturas a horas (cada lectura = 5 minutos)
  const minutesPerReading = 5;
  const actualDayHours = Math.round((lightOnReadings * minutesPerReading) / 60 * 100) / 100;
  const actualNightHours = Math.round((lightOffReadings * minutesPerReading) / 60 * 100) / 100;

  // Calcular diferencias y precisión
  const dayHoursDifference = Math.round((actualDayHours - targetDayHours) * 100) / 100;
  const nightHoursDifference = Math.round((actualNightHours - targetNightHours) * 100) / 100;
  
  // Calcular precisión del ciclo de luz (promedio de cuánto se acerca a los targets)
  const dayAccuracy = targetDayHours > 0 ? Math.max(0, 100 - Math.abs((dayHoursDifference / targetDayHours) * 100)) : 0;
  const nightAccuracy = targetNightHours > 0 ? Math.max(0, 100 - Math.abs((nightHoursDifference / targetNightHours) * 100)) : 0;
  const lightCycleAccuracy = Math.round((dayAccuracy + nightAccuracy) / 2 * 100) / 100;

  return {
    actualDayHours,
    actualNightHours,
    targetDayHours,
    targetNightHours,
    dayHoursDifference,
    nightHoursDifference,
    lightCycleAccuracy
  };
}

function analyzeParameter(
  data: any[], 
  param: string, 
  target: any, 
  hasDayNight: boolean
) {
  const values = data.map(d => d[param]).filter(v => v !== undefined && v !== null && !isNaN(v));
  
  if (values.length === 0) {
    console.log(`⚠️ No hay valores válidos para el parámetro ${param}. Datos disponibles:`, data.length);
    return {
      avg: 0,
      min: 0,
      max: 0,
      outOfRangeHours: 0,
      outOfRangePercentage: 0,
      stdDev: 0,
      coefficientOfVariation: 0,
      trend: '→ 0%',
      targetBias: '→',
      stability: 'stable' as const
    };
  }

  const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
  const min = Math.min(...values);
  const max = Math.max(...values);

  // Calcular desviación estándar
  const variance = values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const coefficientOfVariation = avg !== 0 ? (stdDev / avg) * 100 : 0;

  // Calcular tendencia usando regresión lineal simple
  const n = values.length;
  const xValues = Array.from({length: n}, (_, i) => i);
  const sumX = xValues.reduce((sum, x) => sum + x, 0);
  const sumY = values.reduce((sum, y) => sum + y, 0);
  const sumXY = xValues.reduce((sum, x, i) => sum + x * values[i], 0);
  const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);
  
  const slope = n > 1 ? (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX) : 0;
  const trendPercentage = avg !== 0 ? (slope * n / avg) * 100 : 0;
  
  let trend: string;
  if (Math.abs(trendPercentage) < 1) {
    trend = '→ 0%';
  } else if (trendPercentage > 0) {
    trend = `↗ +${Math.round(trendPercentage * 10) / 10}%`;
  } else {
    trend = `↘ ${Math.round(trendPercentage * 10) / 10}%`;
  }

  // Calcular sesgo hacia target (targetBias)
  let targetBias: string;
  let targetRange: any;
  
  if (hasDayNight) {
    // Para targets con día/noche, usar un promedio ponderado o el más restrictivo
    const dayRange = target.day;
    const nightRange = target.night;
    targetRange = {
      min: Math.min(dayRange.min, nightRange.min),
      max: Math.max(dayRange.max, nightRange.max),
      optimalMin: (dayRange.min + nightRange.min) / 2,
      optimalMax: (dayRange.max + nightRange.max) / 2
    };
  } else if (target.min !== undefined && target.max !== undefined) {
    targetRange = {
      min: target.min,
      max: target.max,
      optimalMin: target.min + (target.max - target.min) * 0.3,
      optimalMax: target.max - (target.max - target.min) * 0.3
    };
  } else {
    targetRange = { min: 0, max: 100, optimalMin: 30, optimalMax: 70 };
  }

  const optimalCenter = (targetRange.optimalMin + targetRange.optimalMax) / 2;
  const deviation = ((avg - optimalCenter) / optimalCenter) * 100;

  if (param === 'temperature') {
    if (deviation > 5) targetBias = '🔥';  // Muy caliente
    else if (deviation < -5) targetBias = '❄️';  // Muy frío
    else targetBias = '✅';  // En rango óptimo
  } else if (param === 'humidity') {
    if (deviation > 8) targetBias = '💧';  // Muy húmedo
    else if (deviation < -8) targetBias = '☀️';  // Muy seco
    else targetBias = '✅';  // En rango óptimo
  } else if (param === 'vpd') {
    if (deviation > 15) targetBias = '📈';  // Muy alto
    else if (deviation < -15) targetBias = '📉';  // Muy bajo
    else targetBias = '✅';  // En rango óptimo
  } else if (param === 'co2') {
    if (deviation > 10) targetBias = '📈';  // Muy alto
    else if (deviation < -10) targetBias = '📉';  // Muy bajo
    else targetBias = '✅';  // En rango óptimo
  } else {
    targetBias = '✅';
  }

  // Determinar estabilidad basada en coeficiente de variación
  let stability: 'stable' | 'moderate' | 'variable';
  if (coefficientOfVariation < 5) stability = 'stable';
  else if (coefficientOfVariation < 15) stability = 'moderate';
  else stability = 'variable';

  let outOfRange = 0;
  
  if (hasDayNight) {
    // Para períodos 'all' con targets día/noche, evaluar cada punto según su período
    outOfRange = data.filter(d => {
      const value = d[param];
      if (value === undefined || value === null || isNaN(value)) return false;
      
      const range = d.isDayTime ? target.day : target.night;
      return value < range.min || value > range.max;
    }).length;
  } else {
    // Para períodos específicos ('day' o 'night') o targets simples
    outOfRange = data.filter(d => {
      const value = d[param];
      if (value === undefined || value === null || isNaN(value)) return false;
      
      // Determinar el rango correcto
      let range;
      if (target.min !== undefined && target.max !== undefined) {
        // Target simple con min/max directo
        range = target;
      } else if (target.day && target.night) {
        // Target con día/noche, pero ya filtrado por período
        // En este caso, target debería ser ya day o night específico
        range = target.day || target.night || target;
      } else {
        // Fallback
        range = target;
      }
      
      return value < range.min || value > range.max;
    }).length;
  }

  const outOfRangeHours = (outOfRange * 5) / 60; // Asumiendo lecturas cada 5 minutos
  const outOfRangePercentage = data.length > 0 ? (outOfRange / data.length) * 100 : 0;

  return {
    avg: Math.round(avg * 100) / 100,
    min: Math.round(min * 100) / 100,
    max: Math.round(max * 100) / 100,
    outOfRangeHours: Math.round(outOfRangeHours * 100) / 100,
    outOfRangePercentage: Math.round(outOfRangePercentage * 100) / 100,
    stdDev: Math.round(stdDev * 100) / 100,
    coefficientOfVariation: Math.round(coefficientOfVariation * 100) / 100,
    trend,
    targetBias,
    stability
  };
}

export function generateAlerts(data: SensorData[], plantSchedule?: PlantSchedule): AlertStatus[] {
  const alerts: AlertStatus[] = [];
  const recentData = data.slice(-12);

  recentData.forEach(reading => {
    Object.keys(ISLAND_TARGETS.islands).forEach(island => {
      const targets = ISLAND_TARGETS.islands[island];
      const islandKey = island as keyof SensorData['temperature'];
      const isDayTime = plantSchedule ? isDayTimeBySchedule(reading.timestamp, plantSchedule) : reading.lights[islandKey] === 1;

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

      // Handle VPD - can be simple range or day/night specific for albahaca
      let vpdRange;
      if ('day' in targets.vpd && 'night' in targets.vpd) {
        // Day/night specific VPD (albahaca)
        vpdRange = isDayTime ? targets.vpd.day : targets.vpd.night;
      } else {
        // Simple VPD range (lechuga)
        vpdRange = targets.vpd;
      }

      if (vpd < vpdRange.min || vpd > vpdRange.max) {
        alerts.push({
          island,
          parameter: 'vpd',
          status: getAlertSeverity(vpd, vpdRange),
          currentValue: vpd,
          targetRange: vpdRange,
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
