import { Targets, CropTargets } from '../types/data';

export const DEFAULT_CROP_TARGETS: CropTargets = {
  lechuga: {
    temperature: {
      day: { min: 22.0, max: 23.7 },
      night: { min: 18.7, max: 20.0 }
    },
    humidity: {
      day: { min: 60, max: 68 },
      night: { min: 65, max: 74 }
    },
    vpd: { min: 0.85, max: 1.2 },
    pH: { min: 6, max: 6.9 },
    ec: { min: 1.42, max: 1.55 }
  },
  albahaca: {
    temperature: {
      day: { min: 26.0, max: 28.0 },
      night: { min: 20.5, max: 22.5 }
    },
    humidity: {
      day: { min: 60, max: 80 },
      night: { min: 70, max: 80 }
    },
    vpd: { 
      day: { min: 0.7, max: 1.2 },
      night: { min: 0.65, max: 1.0 }
    },
    pH: { min: 6, max: 6.9 },
    ec: { min: 1.42, max: 1.5 }
  }
};

// Parcela 2: 6 islas de engorda - targets configurables por cultivo
export const ISLAND_TARGETS: Targets = {
  islands: {
    // Islas 1-3: Lechuga
    i1: {
      temperature: {
        day: { min: 22.0, max: 23.7 },
        night: { min: 18.7, max: 20.0 }
      },
      humidity: {
        day: { min: 60, max: 68 },
        night: { min: 65, max: 74 }
      },
      vpd: { min: 0.85, max: 1.2 },
      pH: { min: 6, max: 6.9 },
      ec: { min: 1.42, max: 1.55 }
    },
    i2: {
      temperature: {
        day: { min: 22.0, max: 23.7 },
        night: { min: 18.7, max: 20.0 }
      },
      humidity: {
        day: { min: 60, max: 68 },
        night: { min: 65, max: 74 }
      },
      vpd: { min: 0.85, max: 1.2 },
      pH: { min: 6, max: 6.9 },
      ec: { min: 1.42, max: 1.55 }
    },
    i3: {
      temperature: {
        day: { min: 22.0, max: 23.7 },
        night: { min: 18.7, max: 20.0 }
      },
      humidity: {
        day: { min: 60, max: 68 },
        night: { min: 65, max: 74 }
      },
      vpd: { min: 0.85, max: 1.2 },
      pH: { min: 6, max: 6.9 },
      ec: { min: 1.42, max: 1.55 }
    },
    // Islas 4-6: Albahaca  
    i4: {
      temperature: {
        day: { min: 26.0, max: 28.0 },
        night: { min: 20.5, max: 22.5 }
      },
      humidity: {
        day: { min: 60, max: 80 },
        night: { min: 70, max: 80 }
      },
      vpd: { 
        day: { min: 0.7, max: 1.2 },
        night: { min: 0.65, max: 1.0 }
      },
      pH: { min: 6, max: 6.9 },
      ec: { min: 1.42, max: 1.5 }
    },
    i5: {
      temperature: {
        day: { min: 26.0, max: 28.0 },
        night: { min: 20.5, max: 22.5 }
      },
      humidity: {
        day: { min: 60, max: 80 },
        night: { min: 70, max: 80 }
      },
      vpd: { 
        day: { min: 0.7, max: 1.2 },
        night: { min: 0.65, max: 1.0 }
      },
      pH: { min: 6, max: 6.9 },
      ec: { min: 1.42, max: 1.5 }
    },
    i6: {
      temperature: {
        day: { min: 26.0, max: 28.0 },
        night: { min: 20.5, max: 22.5 }
      },
      humidity: {
        day: { min: 60, max: 80 },
        night: { min: 70, max: 80 }
      },
      vpd: { 
        day: { min: 0.7, max: 1.2 },
        night: { min: 0.65, max: 1.0 }
      },
      pH: { min: 6, max: 6.9 },
      ec: { min: 1.42, max: 1.5 }
    }
  }
};

export const ISLAND_NAMES = {
  i1: 'Isla 1 (Lechuga)',
  i2: 'Isla 2 (Lechuga)', 
  i3: 'Isla 3 (Lechuga)',
  i4: 'Isla 4 (Albahaca)',
  i5: 'Isla 5 (Albahaca)',
  i6: 'Isla 6 (Albahaca)'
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

// Parcela 2: Organización por cultivo
export const CROP_GROUPS = {
  lechuga: ['i1', 'i2', 'i3'],
  albahaca: ['i4', 'i5', 'i6']
};

export const HARVEST_SCHEDULE = {
  // Rotación semanal de cosecha por cultivo
  lechuga_cycle: ['i1', 'i2', 'i3'],
  albahaca_cycle: ['i4', 'i5', 'i6']
};

export const CROP_NAMES = {
  lechuga: 'Lechuga',
  albahaca: 'Albahaca'
};