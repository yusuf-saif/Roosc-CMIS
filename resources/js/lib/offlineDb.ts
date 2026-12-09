import Dexie, { type Table } from 'dexie';

export interface OfflineInspection {
  id?: number;
  client_uuid: string;
  site_id: number;
  site_name: string;
  physical_progress_pct: number;
  captured_latitude: number | null;
  captured_longitude: number | null;
  safeguards_checklist: Record<string, boolean>;
  remarks: string;
  photos: Blob[];
  captured_at: string;
  sync_status: 'pending' | 'syncing' | 'synced' | 'failed';
  sync_error?: string;
}

export class RooscOfflineDatabase extends Dexie {
  inspections!: Table<OfflineInspection, number>;

  constructor() {
    super('RooscCmisOfflineDB');
    this.version(1).stores({
      inspections: '++id, client_uuid, site_id, sync_status, captured_at',
    });
  }
}

export const offlineDb = new RooscOfflineDatabase();
