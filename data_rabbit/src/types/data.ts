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

export interface WeeklyAnalysis {
  week: number;
  year: number;
  islands: {
    [key: string]: {
      temperature: {
        avg: number;
        min: number;
        max: number;
        outOfRangeHours: number;
        outOfRangePercentage: number;
      };
      humidity: {
        avg: number;
        min: number;
        max: number;
        outOfRangeHours: number;
        outOfRangePercentage: number;
      };
      vpd: {
        avg: number;
        min: number;
        max: number;
        outOfRangeHours: number;
        outOfRangePercentage: number;
      };
      co2?: {
        avg: number;
        min: number;
        max: number;
        outOfRangeHours: number;
        outOfRangePercentage: number;
      };
    };
  };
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