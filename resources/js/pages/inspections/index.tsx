import React, { useEffect, useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import {
  calculateHaversineMeters,
  offlineDb,
  type OfflineInspectionItem,
} from '@/offline/db';
import { type BreadcrumbItem } from '@/types';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  CloudOff,
  CloudUpload,
  Crosshair,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';

interface SiteOption {
  id: number;
  site_code: string;
  name: string;
  lga: string;
  latitude: number;
  longitude: number;
  contract_number: string | null;
  status: string;
}

interface InspectionRow {
  id: number;
  client_uuid: string;
  site_code: string;
  site_name: string;
  lga: string;
  inspector: string;
  inspected_at: string;
  gps_latitude: number;
  gps_longitude: number;
  compliance_status: string;
  checklist_payload: {
    physical_progress_pct?: number;
    geofence_distance_meters?: number;
    geofence_verified?: boolean;
  };
  overall_remarks: string | null;
  photos_count: number;
}

interface NcrRow {
  id: number;
  ncr_number: string;
  site_code: string;
  site_name: string;
  lga: string;
  severity: 'minor' | 'major' | 'critical';
  defect_description: string;
  required_corrective_action: string;
  target_closure_date: string;
  status: string;
  raiser: string;
  closer: string | null;
}

interface Props {
  sites: SiteOption[];
  inspections: InspectionRow[];
  ncrs: NcrRow[];
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'GIS Command Center', href: '/dashboard' },
  { title: 'Field Supervision & E&S Safeguards', href: '/inspections' },
];

export default function InspectionsIndex({ sites, inspections, ncrs }: Props) {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [queuedItems, setQueuedItems] = useState<OfflineInspectionItem[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Form state
  const [siteId, setSiteId] = useState<number>(sites[0]?.id ?? 1);
  const [gpsLat, setGpsLat] = useState<string>(sites[0] ? String(sites[0].latitude) : '10.5264');
  const [gpsLng, setGpsLng] = useState<string>(sites[0] ? String(sites[0].longitude) : '7.4388');
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(8.5);
  const [progressPct, setProgressPct] = useState<number>(65);
  const [ppeOk, setPpeOk] = useState(true);
  const [grmOk, setGrmOk] = useState(true);
  const [wasteOk, setWasteOk] = useState(true);
  const [cubeOk, setCubeOk] = useState(true);
  const [compliance, setCompliance] = useState<'compliant' | 'minor_issues' | 'non_compliant'>('compliant');
  const [remarks, setRemarks] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);

  // NCR fields
  const [raiseNcr, setRaiseNcr] = useState(false);
  const [ncrSeverity, setNcrSeverity] = useState<'minor' | 'major' | 'critical'>('major');
  const [ncrDefect, setNcrDefect] = useState('');
  const [ncrAction, setNcrAction] = useState('');
  const [ncrDueDate, setNcrDueDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );

  const selectedSite = useMemo(
    () => sites.find((s) => s.id === Number(siteId)),
    [sites, siteId]
  );

  const geofenceDistance = useMemo(() => {
    if (!selectedSite) return null;
    const lat = parseFloat(gpsLat);
    const lng = parseFloat(gpsLng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
    return calculateHaversineMeters(selectedSite.latitude, selectedSite.longitude, lat, lng);
  }, [selectedSite, gpsLat, gpsLng]);

  const refreshQueue = async () => {
    const items = await offlineDb.inspectionQueue.toArray();
    setQueuedItems(items);
  };

  useEffect(() => {
    refreshQueue();
    const onOnline = () => {
      setIsOnline(true);
      syncOfflineQueue();
    };
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const captureDeviceGps = () => {
    if (!navigator.geolocation) {
      setStatusBanner('Browser geolocation unavailable; using manual coordinates.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLat(pos.coords.latitude.toFixed(6));
        setGpsLng(pos.coords.longitude.toFixed(6));
        setGpsAccuracy(Math.round(pos.coords.accuracy * 10) / 10);
        setStatusBanner(`GPS locked (±${Math.round(pos.coords.accuracy)}m accuracy).`);
      },
      (err) => {
        setStatusBanner(`GPS lock warning: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const getCsrfToken = (): string => {
    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
  };

  const postItemToServer = async (item: OfflineInspectionItem): Promise<boolean> => {
    const fd = new FormData();
    fd.append('client_uuid', item.client_uuid);
    fd.append('site_id', String(item.site_id));
    fd.append('inspected_at', item.inspected_at);
    fd.append('gps_latitude', String(item.gps_latitude));
    fd.append('gps_longitude', String(item.gps_longitude));
    if (item.gps_accuracy_meters !== null) {
      fd.append('gps_accuracy_meters', String(item.gps_accuracy_meters));
    }
    if (item.geofence_distance_meters !== null) {
      fd.append('geofence_distance_meters', String(item.geofence_distance_meters));
    }
    fd.append('physical_progress_pct', String(item.physical_progress_pct));
    fd.append('ppe_compliance', item.ppe_compliance ? '1' : '0');
    fd.append('grievance_redress_signboard', item.grievance_redress_signboard ? '1' : '0');
    fd.append('waste_management_ok', item.waste_management_ok ? '1' : '0');
    fd.append('concrete_cube_test_passed', item.concrete_cube_test_passed ? '1' : '0');
    fd.append('compliance_status', item.compliance_status);
    fd.append('overall_remarks', item.overall_remarks);
    fd.append('raise_ncr', item.raise_ncr ? '1' : '0');
    if (item.raise_ncr) {
      fd.append('ncr_severity', item.ncr_severity);
      fd.append('ncr_defect_description', item.ncr_defect_description);
      fd.append('ncr_corrective_action', item.ncr_corrective_action);
      fd.append('ncr_target_closure_date', item.ncr_target_closure_date);
    }
    item.photos.forEach((blob, idx) => {
      fd.append(`photos[${idx}]`, blob, `site-evidence-${idx + 1}.jpg`);
    });

    const response = await fetch('/inspections/sync', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'X-XSRF-TOKEN': getCsrfToken(),
      },
      body: fd,
    });

    return response.ok;
  };

  const syncOfflineQueue = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const pending = await offlineDb.inspectionQueue.toArray();
      let syncedCount = 0;

      for (const item of pending) {
        try {
          const ok = await postItemToServer(item);
          if (ok && item.id !== undefined) {
            await offlineDb.inspectionQueue.delete(item.id);
            syncedCount++;
          } else if (item.id !== undefined) {
            await offlineDb.inspectionQueue.update(item.id, {
              sync_status: 'failed',
              last_error: 'Server rejected payload',
            });
          }
        } catch {
          if (item.id !== undefined) {
            await offlineDb.inspectionQueue.update(item.id, {
              sync_status: 'failed',
              last_error: 'Network unreachable',
            });
          }
        }
      }

      await refreshQueue();
      if (syncedCount > 0) {
        setStatusBanner(`Synced ${syncedCount} queued field inspection(s) to Kaduna ROOSC server.`);
        router.reload({ only: ['inspections', 'ncrs', 'sites'] });
      }
    } finally {
      setSyncing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSite) return;
    setSubmitting(true);

    const payload: OfflineInspectionItem = {
      client_uuid: crypto.randomUUID(),
      site_id: selectedSite.id,
      site_code: selectedSite.site_code,
      site_name: selectedSite.name,
      inspected_at: new Date().toISOString(),
      gps_latitude: parseFloat(gpsLat),
      gps_longitude: parseFloat(gpsLng),
      gps_accuracy_meters: gpsAccuracy,
      geofence_distance_meters: geofenceDistance,
      physical_progress_pct: progressPct,
      ppe_compliance: ppeOk,
      grievance_redress_signboard: grmOk,
      waste_management_ok: wasteOk,
      concrete_cube_test_passed: cubeOk,
      compliance_status: compliance,
      overall_remarks: remarks,
      raise_ncr: raiseNcr,
      ncr_severity: ncrSeverity,
      ncr_defect_description: ncrDefect,
      ncr_corrective_action: ncrAction,
      ncr_target_closure_date: ncrDueDate,
      photos,
      sync_status: 'pending',
      created_at: new Date().toISOString(),
    };

    try {
      if (navigator.onLine) {
        const ok = await postItemToServer(payload);
        if (ok) {
          setStatusBanner(`Field inspection & E&S checklist recorded for ${selectedSite.site_code}.`);
          setRemarks('');
          setPhotos([]);
          setRaiseNcr(false);
          setNcrDefect('');
          router.reload({ only: ['inspections', 'ncrs', 'sites'] });
          return;
        }
      }

      await offlineDb.inspectionQueue.add(payload);
      await refreshQueue();
      setStatusBanner(
        `Offline mode: Inspection for ${selectedSite.site_code} saved to IndexedDB queue and will auto-sync when connectivity returns.`
      );
      setRemarks('');
      setPhotos([]);
    } finally {
      setSubmitting(false);
    }
  };

  const transitionNcr = (ncrId: number, action: 'contractor_respond' | 'verify_close') => {
    router.post(`/ncrs/${ncrId}/transition`, { action }, { preserveScroll: true });
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Field Supervision & E&S Safeguards PWA — Kaduna ROOSC CMIS" />

      <div className="flex flex-col gap-6 p-4 md:p-6">
        {/* Connectivity & Offline Sync Bar */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isOnline
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {isOnline ? <CheckCircle2 className="h-3.5 w-3.5" /> : <CloudOff className="h-3.5 w-3.5" />}
                {isOnline ? 'Online — Live Sync Active' : 'Offline Mode — IndexedDB Queue Active'}
              </span>
              {queuedItems.length > 0 && (
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                  {queuedItems.length} Pending Offline Inspection(s)
                </span>
              )}
            </div>
            <h1 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
              Field Engineering Supervision &amp; E&amp;S Safeguards Log
            </h1>
          </div>

          {queuedItems.length > 0 && (
            <button
              type="button"
              onClick={syncOfflineQueue}
              disabled={syncing || !isOnline}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing Queue...' : `Sync Now (${queuedItems.length})`}
            </button>
          )}
        </div>

        {statusBanner && (
          <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-medium text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200">
            {statusBanner}
          </div>
        )}

        {/* Field Inspection Capture Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Log Site Inspection &amp; Safeguard Checklist
            </h2>
            <button
              type="button"
              onClick={captureDeviceGps}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              <Crosshair className="h-3.5 w-3.5 text-sky-600" /> Capture Device GPS
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <div className="md:col-span-2">
              <label className="mb-1 block font-medium">School Site (272 Portfolio)</label>
              <select
                value={siteId}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setSiteId(id);
                  const found = sites.find((s) => s.id === id);
                  if (found) {
                    setGpsLat(String(found.latitude));
                    setGpsLng(String(found.longitude));
                  }
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.site_code} — {s.name} ({s.lga})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium">GPS Latitude</label>
              <input
                type="number"
                step="0.000001"
                value={gpsLat}
                onChange={(e) => setGpsLat(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                required
              />
            </div>

            <div>
              <label className="mb-1 block font-medium">GPS Longitude</label>
              <input
                type="number"
                step="0.000001"
                value={gpsLng}
                onChange={(e) => setGpsLng(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                required
              />
            </div>
          </div>

          {geofenceDistance !== null && (
            <div className="flex items-center gap-2 text-[11px]">
              <span
                className={`rounded px-2 py-0.5 font-semibold ${
                  geofenceDistance <= 500
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                Geofence Offset: {geofenceDistance}m from registered school centroid (
                {geofenceDistance <= 500 ? 'Verified On-Site ≤500m' : 'Outside 500m Radius'})
              </span>
            </div>
          )}

          {/* E&S and Engineering Checklist */}
          <div className="grid gap-4 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/50 md:grid-cols-3">
            <div>
              <label className="mb-1 block font-semibold">
                Verified Physical Progress: <span className="text-sky-600">{progressPct}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={progressPct}
                onChange={(e) => setProgressPct(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <p className="font-semibold">E&amp;S Safeguards &amp; QA Checks</p>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={ppeOk} onChange={(e) => setPpeOk(e.target.checked)} />
                Worker PPE &amp; Site Hoarding Compliant
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={grmOk} onChange={(e) => setGrmOk(e.target.checked)} />
                Community GRM Signboard Mounted
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={wasteOk} onChange={(e) => setWasteOk(e.target.checked)} />
                Environmental Waste &amp; Borrow Pit Safe
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={cubeOk} onChange={(e) => setCubeOk(e.target.checked)} />
                Concrete Cube / Material Quality Passed
              </label>
            </div>

            <div className="space-y-2">
              <div>
                <label className="mb-1 block font-semibold">Overall Compliance Rating</label>
                <select
                  value={compliance}
                  onChange={(e) =>
                    setCompliance(e.target.value as 'compliant' | 'minor_issues' | 'non_compliant')
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="compliant">Compliant (Proceed)</option>
                  <option value="minor_issues">Minor Issues (Observation)</option>
                  <option value="non_compliant">Non-Compliant (Issue NCR)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 font-semibold">
                  <Camera className="h-3.5 w-3.5 text-sky-600" /> Geotagged Site Photos
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setPhotos(Array.from(e.target.files ?? []))}
                  className="w-full text-[11px]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium">Engineer / Safeguards Field Remarks</label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Document structural observations, workforce count, or E&S safeguard notes..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          {/* Optional NCR Trigger */}
          <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-3 dark:border-rose-900/40 dark:bg-rose-950/10">
            <label className="flex items-center gap-2 font-semibold text-rose-800 dark:text-rose-300">
              <input
                type="checkbox"
                checked={raiseNcr}
                onChange={(e) => setRaiseNcr(e.target.checked)}
              />
              <ShieldAlert className="h-4 w-4" /> Raise Formal Non-Conformance Report (NCR) / Stop-Work Notice
            </label>

            {raiseNcr && (
              <div className="mt-3 grid gap-3 md:grid-cols-4">
                <select
                  value={ncrSeverity}
                  onChange={(e) =>
                    setNcrSeverity(e.target.value as 'minor' | 'major' | 'critical')
                  }
                  className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="minor">Minor Defect</option>
                  <option value="major">Major Defect</option>
                  <option value="critical">Critical (Hold IPC)</option>
                </select>
                <input
                  type="text"
                  placeholder="Defect description..."
                  value={ncrDefect}
                  onChange={(e) => setNcrDefect(e.target.value)}
                  className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                  required={raiseNcr}
                />
                <input
                  type="text"
                  placeholder="Required corrective action..."
                  value={ncrAction}
                  onChange={(e) => setNcrAction(e.target.value)}
                  className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                  required={raiseNcr}
                />
                <input
                  type="date"
                  value={ncrDueDate}
                  onChange={(e) => setNcrDueDate(e.target.value)}
                  className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                  required={raiseNcr}
                />
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2 font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
            >
              <CloudUpload className="h-4 w-4" />
              {submitting
                ? 'Saving...'
                : isOnline
                  ? 'Submit & Sync Field Report'
                  : 'Save to Offline Queue'}
            </button>
          </div>
        </form>

        {/* Bottom Grid: Recent Inspections & Active NCR Register */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
              Synced Field Inspection Logs
            </h2>
            <div className="space-y-3 text-xs">
              {inspections.map((ins) => (
                <div key={ins.id} className="rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-sky-700 dark:text-sky-400">
                      {ins.site_code} &bull; {ins.lga}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase dark:bg-slate-800">
                      {ins.compliance_status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold">{ins.site_name}</p>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-300">{ins.overall_remarks}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      Progress: <strong>{ins.checklist_payload?.physical_progress_pct ?? 0}%</strong> &bull; Photos: {ins.photos_count}
                    </span>
                    <span>
                      {ins.inspector} &bull; {ins.inspected_at}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <AlertTriangle className="h-4 w-4 text-rose-600" /> E&amp;S / Quality Non-Conformance Register (NCR)
            </h2>
            <div className="space-y-3 text-xs">
              {ncrs.map((ncr) => (
                <div key={ncr.id} className="rounded-lg border border-rose-100 p-3 dark:border-rose-900/40">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-rose-700">{ncr.ncr_number}</span>
                    <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-rose-800">
                      {ncr.severity} &bull; {ncr.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold">
                    {ncr.site_name} ({ncr.lga})
                  </p>
                  <p className="mt-0.5 text-slate-700 dark:text-slate-300">{ncr.defect_description}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Corrective Action: {ncr.required_corrective_action} (Due: {ncr.target_closure_date})
                  </p>
                  {ncr.status !== 'verified_closed' && (
                    <div className="mt-2 flex gap-2">
                      {ncr.status === 'open' && (
                        <button
                          type="button"
                          onClick={() => transitionNcr(ncr.id, 'contractor_respond')}
                          className="rounded bg-amber-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-amber-700"
                        >
                          Log Contractor Rectification
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => transitionNcr(ncr.id, 'verify_close')}
                        className="rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-700"
                      >
                        Verify &amp; Close NCR
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
