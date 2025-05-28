import { Targets, CropTargets } from '../types/data';

export const DEFAULT_CROP_TARGETS: CropTargets = {
  lechuga: {
    temperature: {
      day: { min: 22, max: 23.7 },
      night: { min: 18.7, max: 20 }
    },
    humidity: {
      day: { min: 60, max: 68 },
      night: { min: 65, max: 74 }
    },
    vpd: { min: 0.85, max: 1.2 },
    pH: { min: 6, max: 6.9 },
    ec: { min: 1.42, max: 1.55 },
    co2: { min: 950, max: 1100 }
  },
  albahaca: {
    temperature: {
      day: { min: 22.5, max: 24.2 },
      night: { min: 18.7, max: 20 }
    },
    humidity: {
      day: { min: 72, max: 80 },
      night: { min: 74, max: 82 }
    },
    vpd: { min: 0.75, max: 1.4 },
    pH: { min: 6, max: 6.9 },
    ec: { min: 1.42, max: 1.5 },
    co2: { min: 950, max: 1100 }
  }
};

export const ISLAND_TARGETS: Targets = {
  islands: {
    i1: {
      temperature: {
        day: { min: 22, max: 23.7 },
        night: { min: 18.7, max: 20 }
      },
      humidity: {
        day: { min: 60, max: 68 },
        night: { min: 65, max: 74 }
      },
      vpd: { min: 0.85, max: 1.2 },
      pH: { min: 6, max: 6.9 },
      ec: { min: 1.42, max: 1.55 },
      co2: { min: 950, max: 1100 }
    },
    i2: {
      temperature: {
        day: { min: 22, max: 23.7 },
        night: { min: 18.7, max: 20 }
      },
      humidity: {
        day: { min: 60, max: 68 },
        night: { min: 65, max: 74 }
      },
      vpd: { min: 0.85, max: 1.2 },
      pH: { min: 6, max: 6.9 },
      ec: { min: 1.42, max: 1.55 },
      co2: { min: 950, max: 1100 }
    },
    i3: {
      temperature: {
        day: { min: 22.5, max: 23.5 },
        night: { min: 18.7, max: 20 }
      },
      humidity: {
        day: { min: 60, max: 72 },
        night: { min: 65, max: 74 }
      },
      vpd: { min: 0.85, max: 1.2 },
      pH: { min: 6, max: 6.9 },
      ec: { min: 1.42, max: 1.5 }
    },
    i4: {
      temperature: {
        day: { min: 22.8, max: 23.7 },
        night: { min: 18.7, max: 20 }
      },
      humidity: {
        day: { min: 60, max: 65 },
        night: { min: 65, max: 74 }
      },
      vpd: { min: 0.85, max: 1.2 },
      pH: { min: 6, max: 6.9 },
      ec: { min: 1.42, max: 1.5 }
    },
    i5: {
      temperature: {
        day: { min: 22.5, max: 24.2 },
        night: { min: 18.7, max: 20 }
      },
      humidity: {
        day: { min: 72, max: 80 },
        night: { min: 74, max: 82 }
      },
      vpd: { min: 0.75, max: 1.4 },
      pH: { min: 6, max: 6.9 },
      ec: { min: 1.42, max: 1.5 }
    },
    i6: {
      temperature: {
        day: { min: 22.5, max: 24.2 },
        night: { min: 18.7, max: 20 }
      },
      humidity: {
        day: { min: 72, max: 80 },
        night: { min: 74, max: 82 }
      },
      vpd: { min: 0.75, max: 1.4 },
      pH: { min: 6, max: 6.9 },
      ec: { min: 1.42, max: 1.5 }
    }
  }
};

export const ISLAND_NAMES = {
  i1: 'Isla 1',
  i2: 'Isla 2', 
  i3: 'Isla 3',
  i4: 'Isla 4',
  i5: 'Isla 5',
  i6: 'Isla 6'
};

export const PARAMETER_NAMES = {
  temperature: 'Temperatura',
  humidity: 'Humedad',
  vpd: 'VPD',
  co2: 'CO2',
  pH: 'pH',
  ec: 'EC'
};

export const UNITS = {
  temperature: '°C',
  humidity: '%',
  vpd: 'kPa',
  co2: 'ppm',
  pH: '',
  ec: 'mS/cm'
};

export const SECTORS = {
  A: ['i1', 'i2', 'i3', 'i4'],
  B: ['i5', 'i6']
};

export const HARVEST_SCHEDULE = {
  week1: ['i1', 'i6_third'],
  week2: ['i5', 'i6_third'],  
  week3: ['i2', 'i6_third']
};

export const CROP_NAMES = {
  lechuga: 'Lechuga',
  albahaca: 'Albahaca'
};