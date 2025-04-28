export interface SensorData {
  time: string;
  [key: string]: number | null | string;
}

export interface TimeData {
  [time: string]: SensorData[];
}

export interface SystemData {
  [section: string]: TimeData;
}

export interface OptimalRanges {
  temperature: {
    min: number;
    max: number;
  };
  humidity: {
    min: number;
    max: number;
  };
  co2: {
    min: number;
    max: number;
  };
  ph: {
    min: number;
    max: number;
  };
  ec: {
    min: number;
    max: number;
  };
  vpd: {
    min: number;
    max: number;
  };
}

export interface SpaceConfig {
  day: OptimalRanges;
  night: OptimalRanges;
}

export interface SystemConfig {
  parcela2: SpaceConfig;
  almacigo: SpaceConfig;
} 