export interface SensorData {
  timestamp: Date;
  week: number;
  year: number;
  temperature: {
    i1: number;
    i2: number;
    i3: number;
    i4: number;
    i5: number;
    i6: number;
  };
  humidity: {
    i1: number;
    i2: number;
    i3: number;
    i4: number;
    i5: number;
    i6: number;
  };
  vpd: {
    i1: number;
    i2: number;
    i3: number;
    i4: number;
    i5: number;
    i6: number;
  };
  co2: number;
  lights: {
    i1: number;
    i2: number;
    i3: number;
    i4: number;
    i5: number;
    i6: number;
  };
}

export interface TargetRange {
  min: number;
  max: number;
}

export interface IslandTargets {
  temperature: {
    day: TargetRange;
    night: TargetRange;
  };
  humidity: {
    day: TargetRange;
    night: TargetRange;
  };
  vpd: TargetRange | {
    day: TargetRange;
    night: TargetRange;
  };
  pH: TargetRange;
  ec: TargetRange;
  co2?: TargetRange;
}

export interface Targets {
  islands: {
    [key: string]: IslandTargets;
  };
}

export interface CropTargets {
  lechuga: IslandTargets;
  albahaca: IslandTargets;
}

export interface AlertStatus {
  island: string;
  parameter: string;
  status: 'ok' | 'warning' | 'critical';
  currentValue: number;
  targetRange: TargetRange;
  isDayTime: boolean;
  timestamp: Date;
}

export interface ParameterAnalysis {
  avg: number;
  min: number;
  max: number;
  outOfRangeHours: number;
  outOfRangePercentage: number;
  stdDev?: number;
  coefficientOfVariation?: number;
  trend?: string;
  targetBias?: string;
  stability?: 'stable' | 'moderate' | 'variable';
}

export interface LightAnalysis {
  actualDayHours: number;
  actualNightHours: number;
  targetDayHours: number;
  targetNightHours: number;
  dayHoursDifference: number;
  nightHoursDifference: number;
  lightCycleAccuracy: number; // Porcentaje de precisión del ciclo de luz
}

export interface WeeklyAnalysis {
  week: number;
  year: number;
  islands: {
    [key: string]: {
      temperature: ParameterAnalysis;
      humidity: ParameterAnalysis;
      vpd: ParameterAnalysis;
      co2?: ParameterAnalysis;
      lightAnalysis?: LightAnalysis;
    };
  };
}

export interface IslandCropMapping {
  i1: 'lechuga' | 'albahaca';
  i2: 'lechuga' | 'albahaca';
  i3: 'lechuga' | 'albahaca';
  i4: 'lechuga' | 'albahaca';
  i5: 'lechuga' | 'albahaca';
  i6: 'lechuga' | 'albahaca';
}

export interface ComparisonData {
  parameter: string;
  island: string;
  week1: {
    week: number;
    year: number;
    value: number;
  };
  week2: {
    week: number;
    year: number;
    value: number;
  };
  difference: number;
  percentageChange: number;
}