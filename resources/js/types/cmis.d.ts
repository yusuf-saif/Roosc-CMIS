export type InterventionType = 'new_construction' | 'rehabilitation';

export type UserRole =
    | 'project_coordinator'
    | 'deputy_project_coordinator'
    | 'project_engineer'
    | 'project_architect'
    | 'quantity_surveyor'
    | 'me_officer'
    | 'safeguards_officer'
    | 'ict_admin'
    | 'supervising_consultant'
    | 'supervising_engineer'
    | 'contractor'
    | 'government_official';

export interface Site {
    id: number;
    site_code: string;
    name: string;
    lga_id: number;
    lga_name: string;
    ward_name: string | null;
    intervention_type: InterventionType;
    latitude: number | null;
    longitude: number | null;
    status: string;
}

export interface OfflineInspectionRecord {
    id?: number;
    client_uuid: string;
    site_id: number;
    contract_id: number;
    inspected_at: string;
    gps_latitude: number;
    gps_longitude: number;
    gps_accuracy_meters?: number;
    checklist_payload: Record<string, unknown>;
    overall_remarks?: string;
    compliance_status: 'compliant' | 'minor_issues' | 'non_compliant';
    ncr?: {
        severity: 'minor' | 'major' | 'critical';
        defect_description: string;
        required_corrective_action: string;
        target_closure_date: string;
    };
    photos: Array<{
        filename: string;
        mime_type: string;
        blob: Blob;
        captured_at: string;
    }>;
    sync_status: 'pending' | 'syncing' | 'synced' | 'failed';
    error_message?: string;
}
