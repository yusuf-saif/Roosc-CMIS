import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { AlertTriangle, Building2, ExternalLink, Search } from 'lucide-react';

interface SiteRow {
  id: number;
  site_code: string;
  name: string;
  lga: string;
  senatorial_zone: string;
  intervention_type: 'new_construction' | 'rehabilitation';
  status: string;
  progress_pct: number;
  open_ncrs_count: number;
  contract: {
    id: number;
    contract_number: string;
    contractor: string;
    funding_source: string;
    revised_contract_sum: number;
  } | null;
}

interface Props {
  sites: {
    data: SiteRow[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
  };
  lgas: { id: number; name: string }[];
  filters: {
    search?: string;
    lga_id?: string;
    intervention_type?: string;
    status?: string;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'GIS Command Center', href: '/dashboard' },
  { title: 'School Sites Portfolio', href: '/sites' },
];

export default function SitesIndex({ sites, lgas, filters }: Props) {
  const [search, setSearch] = useState(filters.search ?? '');
  const [lgaId, setLgaId] = useState(filters.lga_id ?? '');
  const [type, setType] = useState(filters.intervention_type ?? '');
  const [status, setStatus] = useState(filters.status ?? '');

  const applyFilters = (overrides: Record<string, string> = {}) => {
    router.get(
      '/sites',
      {
        search,
        lga_id: lgaId,
        intervention_type: type,
        status,
        ...overrides,
      },
      { preserveState: true, replace: true }
    );
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="School Sites Portfolio (272) — Kaduna ROOSC CMIS" />

      <div className="flex flex-col gap-5 p-4 md:p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Kaduna School Sites Registry ({sites.total})
            </h1>
            <p className="text-xs text-slate-500">
              102 New School Constructions &amp; 170 School Rehabilitations across 23 LGAs
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
              placeholder="Search site code, school name, or LGA..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <select
            value={lgaId}
            onChange={(e) => {
              setLgaId(e.target.value);
              applyFilters({ lga_id: e.target.value });
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="">All 23 LGAs</option>
            {lgas.map((lga) => (
              <option key={lga.id} value={lga.id}>
                {lga.name}
              </option>
            ))}
          </select>

          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              applyFilters({ intervention_type: e.target.value });
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="">All Intervention Types</option>
            <option value="new_construction">New Construction (102)</option>
            <option value="rehabilitation">Rehabilitation (170)</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              applyFilters({ status: e.target.value });
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="">All Statuses</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="delayed">Delayed</option>
            <option value="planned">Planned</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Site Code</th>
                  <th className="px-4 py-3 font-semibold">School &amp; LGA</th>
                  <th className="px-4 py-3 font-semibold">Scope</th>
                  <th className="px-4 py-3 font-semibold">Contractor / Donor</th>
                  <th className="px-4 py-3 font-semibold">Progress</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sites.data.map((site) => (
                  <tr key={site.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono font-semibold text-sky-700 dark:text-sky-400">
                      {site.site_code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-white">{site.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {site.lga} LGA &bull; {site.senatorial_zone}
                      </p>
                    </td>
                    <td className="px-4 py-3 capitalize">
                      {site.intervention_type.replace('_', ' ')}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-800 dark:text-slate-200">
                        {site.contract?.contractor ?? 'Unassigned'}
                      </p>
                      <span className="text-[11px] font-medium text-sky-700 dark:text-sky-400">
                        {site.contract?.funding_source ?? '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                          <div
                            className="h-full rounded-full bg-sky-600"
                            style={{ width: `${site.progress_pct}%` }}
                          />
                        </div>
                        <span className="font-semibold">{site.progress_pct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            site.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-700'
                              : site.status === 'delayed'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-sky-100 text-sky-700'
                          }`}
                        >
                          {site.status.replace('_', ' ')}
                        </span>
                        {site.open_ncrs_count > 0 && (
                          <span
                            title={`${site.open_ncrs_count} Open NCR(s)`}
                            className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800"
                          >
                            <AlertTriangle className="h-3 w-3" /> {site.open_ncrs_count}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/sites/${site.id}`}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-sky-600 hover:text-white dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Building2 className="h-3 w-3" /> Open <ExternalLink className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-xs dark:border-slate-800">
            <span className="text-slate-500">Showing {sites.data.length} of {sites.total} sites</span>
            <div className="flex flex-wrap gap-1">
              {sites.links.map((link, idx) => (
                <Link
                  key={idx}
                  href={link.url ?? '#'}
                  preserveScroll
                  className={`rounded px-2.5 py-1 ${
                    link.active
                      ? 'bg-sky-600 font-semibold text-white'
                      : link.url
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                        : 'cursor-not-allowed opacity-40'
                  }`}
                  dangerouslySetInnerHTML={{ __html: link.label }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
