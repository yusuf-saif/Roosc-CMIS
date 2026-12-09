import Dexie, { type Table } from 'dexie';
import type { OfflineInspectionRecord, Site } from '../types/cmis';

export class RooscFieldDatabase extends Dexie {
    sites!: Table<Site, number>;
    inspections!: Table<OfflineInspectionRecord, number>;

    constructor() {
        super('roosc_cmis_field_v1');

        this.version(1).stores({
            sites: 'id, site_code, lga_id, status',
            inspections: '++id, &client_uuid, site_id, contract_id, sync_status, inspected_at',
        });
    }
}

export const fieldDb = new RooscFieldDatabase();
