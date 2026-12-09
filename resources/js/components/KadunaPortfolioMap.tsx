import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export interface SitePin {
  id: number;
  site_code: string;
  name: string;
  lga: string;
  intervention_type: 'new_construction' | 'rehabilitation';
  status: string;
  latitude: number;
  longitude: number;
  progress_pct: number;
}

const statusColors: Record<string, string> = {
  completed: '#16a34a',
  on_track: '#0284c7',
  delayed: '#dc2626',
  planned: '#64748b',
};

export const KadunaPortfolioMap: React.FC<{ sites: SitePin[] }> = ({ sites }) => {
  return (
    <div className="h-[460px] w-full overflow-hidden rounded-xl border border-slate-200 shadow-sm">
      <MapContainer center={[10.5264, 7.4388]} zoom={8} className="h-full w-full">
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {sites.map((site) => (
          <CircleMarker
            key={site.id}
            center={[site.latitude, site.longitude]}
            radius={7}
            pathOptions={{
              color: statusColors[site.status] ?? '#0284c7',
              fillColor: statusColors[site.status] ?? '#0284c7',
              fillOpacity: 0.85,
            }}
          >
            <Popup>
              <div className="space-y-1 text-xs">
                <p className="font-semibold text-slate-900">{site.name}</p>
                <p className="text-slate-600">{site.site_code} &bull; {site.lga} LGA</p>
                <p className="capitalize">Type: {site.intervention_type.replace('_', ' ')}</p>
                <p className="font-medium">Progress: {site.progress_pct}%</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
};
