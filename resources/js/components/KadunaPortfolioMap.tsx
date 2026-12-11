import React, { useMemo, useState } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export interface SitePin {
  id: number;
  site_code: string;
  name: string;
  lga_id: number;
  lga: string;
  senatorial_zone: string;
  intervention_type: 'new_construction' | 'rehabilitation';
  status: string;
  latitude: number;
  longitude: number;
  progress_pct: number;
  contract_number?: string | null;
  funding_source?: string | null;
  contract_sum?: number;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  completed: { label: 'Completed', color: '#16a34a' },
  in_progress: { label: 'In Progress', color: '#0284c7' },
  delayed: { label: 'Delayed / NCR', color: '#dc2626' },
  planned: { label: 'Planned / Mobilizing', color: '#64748b' },
};

interface Props {
  sites: SitePin[];
  selectedLgaId?: number | null;
}

export const KadunaPortfolioMap: React.FC<Props> = ({ sites, selectedLgaId = null }) => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filteredSites = useMemo(() => {
    return sites.filter((site) => {
      if (selectedLgaId && site.lga_id !== selectedLgaId) return false;
      if (statusFilter !== 'all' && site.status !== statusFilter) return false;
      if (typeFilter !== 'all' && site.intervention_type !== typeFilter) return false;
      return true;
    });
  }, [sites, selectedLgaId, statusFilter, typeFilter]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
              statusFilter === 'all'
                ? 'bg-slate-900 text-white dark:bg-sky-600'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            All ({sites.length})
          </button>
          {Object.entries(statusConfig).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                statusFilter === key
                  ? 'bg-slate-900 text-white dark:bg-sky-600'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cfg.color }} />
              {cfg.label}
            </button>
          ))}
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">All Interventions (272)</option>
          <option value="new_construction">New Construction (102)</option>
          <option value="rehabilitation">Rehabilitation (170)</option>
        </select>
      </div>

      <div className="relative h-[460px] w-full overflow-hidden rounded-xl border border-slate-200 shadow-sm dark:border-slate-800">
        <MapContainer center={[10.48, 7.65]} zoom={8} className="z-0 h-full w-full">
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {filteredSites.map((site) => {
            const color = statusConfig[site.status]?.color ?? '#0284c7';
            return (
              <CircleMarker
                key={site.id}
                center={[site.latitude, site.longitude]}
                radius={6}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.85,
                  weight: 1.5,
                }}
              >
                <Popup>
                  <div className="min-w-[210px] space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-sky-700">{site.site_code}</span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase text-slate-700">
                        {site.funding_source ?? 'ROOSC'}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-900">{site.name}</p>
                    <p className="text-slate-600">
                      {site.lga} LGA &bull; {site.senatorial_zone}
                    </p>
                    <p className="capitalize text-slate-700">
                      Scope: {site.intervention_type.replace('_', ' ')}
                    </p>
                    <div className="pt-1">
                      <div className="flex justify-between text-[11px] font-medium">
                        <span>Physical Progress</span>
                        <span>{site.progress_pct}%</span>
                      </div>
                      <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${site.progress_pct}%`, backgroundColor: color }}
                        />
                      </div>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>

        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-lg bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 shadow backdrop-blur dark:bg-slate-900/90 dark:text-slate-200">
          Showing <span className="font-bold text-sky-600">{filteredSites.length}</span> school sites across Kaduna State
        </div>
      </div>
    </div>
  );
};
