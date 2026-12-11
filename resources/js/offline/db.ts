import Dexie, { type Table } from 'dexie';

export interface OfflineInspectionItem {
  id?: number;
  client_uuid: string;
  site_id: number;
  site_code: string;
  site_name: string;
  inspected_at: string;
  gps_latitude: number;
  gps_longitude: number;
  gps_accuracy_meters: number | null;
  geofence_distance_meters: number | null;
  physical_progress_pct: number;
  ppe_compliance: boolean;
  grievance_redress_signboard: boolean;
  waste_management_ok: boolean;
  concrete_cube_test_passed: boolean;
  compliance_status: 'compliant' | 'minor_issues' | 'non_compliant';
  overall_remarks: string;
  raise_ncr: boolean;
  ncr_severity: 'minor' | 'major' | 'critical';
  ncr_defect_description: string;
  ncr_corrective_action: string;
  ncr_target_closure_date: string;
  photos: Blob[];
  sync_status: 'pending' | 'syncing' | 'failed';
  last_error?: string;
  created_at: string;
}

class RooscOfflineDatabase extends Dexie {
  inspectionQueue!: Table<OfflineInspectionItem, number>;

  constructor() {
    super('RooscCmisOfflineDb');
    this.version(1).stores({
      inspectionQueue: '++id, client_uuid, site_id, sync_status, created_at',
    });
  }
}

export const offlineDb = new RooscOfflineDatabase();

export function calculateHaversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}
