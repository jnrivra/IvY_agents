import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { SystemData, SystemConfig } from '../types/data';

interface RabbitDataDB extends DBSchema {
  systemData: {
    key: string;
    value: SystemData;
  };
  config: {
    key: string;
    value: SystemConfig;
  };
}

class DatabaseService {
  private db: IDBPDatabase<RabbitDataDB> | null = null;

  async init() {
    this.db = await openDB<RabbitDataDB>('rabbit-data', 1, {
      upgrade(db) {
        db.createObjectStore('systemData');
        db.createObjectStore('config');
      },
    });
  }

  async saveSystemData(data: SystemData) {
    if (!this.db) await this.init();
    await this.db!.put('systemData', data, 'current');
  }

  async getSystemData(): Promise<SystemData | undefined> {
    if (!this.db) await this.init();
    return await this.db!.get('systemData', 'current');
  }

  async saveConfig(config: SystemConfig) {
    if (!this.db) await this.init();
    await this.db!.put('config', config, 'current');
  }

  async getConfig(): Promise<SystemConfig | undefined> {
    if (!this.db) await this.init();
    return await this.db!.get('config', 'current');
  }
}

export const dbService = new DatabaseService(); 