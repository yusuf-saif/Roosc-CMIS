import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { KadunaPortfolioMap, type SitePin } from '@/components/KadunaPortfolioMap';
import { PortfolioSCurveChart } from '@/components/PortfolioSCurveChart';
import { type BreadcrumbItem } from '@/types';
import {
  AlertTriangle,
  Banknote,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
} from 'lucide-react';

interface DashboardProps {
  kpis: {
    total_sites: number;
    new_builds_count: number;
    rehab_count: number;
    completed_sites: number;
    in_progress_sites: number;
    delayed_sites: number;
    planned_sites: number;
    total_contract_sum: number;
    total_certified: number;
    total_paid: number;
    open_ncrs: number;
    critical_ncrs: number;
  };
  fundingBreakdown: {
    source: string;
    contracts_count: number;
    total_allocation: number;
  }[];
  lgaSummary: {
    id: number;
    name: string;
    code: string;
    senatorial_zone: string;
    sites_count: number;
    new_builds_count: number;
    rehab_count: number;
    completed_count: number;
    delayed_count: number;
    completion_rate: number;
  }[];
  sites: SitePin[];
  recentInspections: {
    id: number;
    site_code: string;
    site_name: string;
    lga: string;
    inspector: string;
    inspected_at: string;
    compliance_status: string;
    progress_pct: number;
  }[];
  sCurveSeries: {
    months: string[];
    planned_physical: (number | null)[];
    actual_physical: (number | null)[];
    financial_disbursed: (number | null)[];
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Executive GIS Command Center', href: '/dashboard' },
];

const formatNairaCompact = (amount: number): string => {
  if (amount >= 1_000_000_000) return `₦${(amount / 1_000_000_000).toFixed(2)}B`;
  if (amount >= 1_000_000) return `₦${(amount / 1_000_000).toFixed(1)}M`;
  return `₦${amount.toLocaleString()}`;
};

export default function Dashboard({
  kpis,
  fundingBreakdown,
  lgaSummary,
  sites,
  recentInspections,
  sCurveSeries,
}: DashboardProps) {
  const [selectedLgaId, setSelectedLgaId] = useState<number | null>(null);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Executive GIS Command Center — Kaduna ROOSC CMIS" />

      <div className="flex flex-col gap-6 p-4 md:p-6">
        {/* Top Banner */}
        <div className="flex flex-col justify-between gap-2 rounded-xl border border-sky-200 bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 p-5 text-white shadow-sm md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              Kaduna State ROOSC Project (NGA-1039)
            </p>
            <h1 className="mt-1 text-xl font-bold tracking-tight md:text-2xl">
              Infrastructure Delivery &amp; GIS Command Center
            </h1>
            <p className="mt-0.5 text-xs text-slate-300">
              Real-time portfolio monitoring across 23 Local Government Areas &bull; 102 New Builds &amp; 170 Rehabilitations
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg bg-white/10 px-3 py-1.5 font-medium backdrop-blur">
              Active Contracts: <strong className="text-sky-300">{kpis.total_sites}</strong>
            </span>
            <span className="rounded-lg bg-emerald-500/20 px-3 py-1.5 font-medium text-emerald-200">
              Completed: <strong>{kpis.completed_sites}</strong>
            </span>
            <span className="rounded-lg bg-rose-500/20 px-3 py-1.5 font-medium text-rose-200">
              Delayed: <strong>{kpis.delayed_sites}</strong>
            </span>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Total School Sites</span>
              <Building2 className="h-4 w-4 text-sky-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{kpis.total_sites}</p>
            <p className="mt-1 text-xs text-slate-500">
              {kpis.new_builds_count} New Builds &bull; {kpis.rehab_count} Rehabilitations
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Total Portfolio Value</span>
              <Banknote className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {formatNairaCompact(kpis.total_contract_sum)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Certified: {formatNairaCompact(kpis.total_certified)} &bull; Paid: {formatNairaCompact(kpis.total_paid)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Site Execution Status</span>
              <CheckCircle2 className="h-4 w-4 text-sky-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {kpis.in_progress_sites + kpis.completed_sites} Active / Done
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {kpis.completed_sites} Handed Over &bull; {kpis.planned_sites} Mobilizing
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Open Defect NCRs</span>
              <AlertTriangle className="h-4 w-4 text-rose-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{kpis.open_ncrs}</p>
            <p className="mt-1 text-xs text-rose-600">
              {kpis.critical_ncrs} Critical Safeguard/Structural Alerts
            </p>
          </div>
        </div>

        {/* Map + S-Curve Row */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-sky-600" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Kaduna 23-LGA Spatial Portfolio Map
                </h2>
              </div>
              {selectedLgaId && (
                <button
                  type="button"
                  onClick={() => setSelectedLgaId(null)}
                  className="text-xs font-medium text-sky-600 hover:underline"
                >
                  Clear LGA Filter
                </button>
              )}
            </div>
            <KadunaPortfolioMap sites={sites} selectedLgaId={selectedLgaId} />
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Physical vs. Financial S-Curve (2026)
              </h2>
              <p className="text-xs text-slate-500">
                Cumulative planned progress against verified site achievement and IPC disbursements
              </p>
              <div className="mt-2">
                <PortfolioSCurveChart data={sCurveSeries} />
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Donor Co-Financing Allocation
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {fundingBreakdown.map((item) => (
                  <div
                    key={item.source}
                    className="rounded-lg bg-slate-50 p-2 text-xs dark:bg-slate-800/60"
                  >
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{item.source}</p>
                    <p className="text-sky-700 dark:text-sky-400">
                      {formatNairaCompact(item.total_allocation)}
                    </p>
                    <p className="text-[11px] text-slate-500">{item.contracts_count} sites</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: 23-LGA Breakdown Table + Recent Field Inspections */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                23 LGA Delivery Scorecard (Click LGA to Filter Map)
              </h2>
              <span className="text-xs text-slate-500">{lgaSummary.length} LGAs</span>
            </div>
            <div className="max-h-[340px] overflow-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <tr>
                    <th className="px-3 py-2 font-semibold">LGA</th>
                    <th className="px-3 py-2 font-semibold">Zone</th>
                    <th className="px-3 py-2 text-right font-semibold">Sites</th>
                    <th className="px-3 py-2 text-right font-semibold">New / Rehab</th>
                    <th className="px-3 py-2 text-right font-semibold">Delayed</th>
                    <th className="px-3 py-2 text-right font-semibold">Completion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {lgaSummary.map((lga) => (
                    <tr
                      key={lga.id}
                      onClick={() => setSelectedLgaId(selectedLgaId === lga.id ? null : lga.id)}
                      className={`cursor-pointer transition hover:bg-sky-50/70 dark:hover:bg-slate-800/60 ${
                        selectedLgaId === lga.id ? 'bg-sky-50 font-medium dark:bg-sky-950/40' : ''
                      }`}
                    >
                      <td className="px-3 py-2 font-medium text-slate-900 dark:text-white">{lga.name}</td>
                      <td className="px-3 py-2 text-slate-500">{lga.senatorial_zone.replace('Kaduna ', '')}</td>
                      <td className="px-3 py-2 text-right font-semibold">{lga.sites_count}</td>
                      <td className="px-3 py-2 text-right text-slate-600 dark:text-slate-300">
                        {lga.new_builds_count} / {lga.rehab_count}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {lga.delayed_count > 0 ? (
                          <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700">
                            {lga.delayed_count}
                          </span>
                        ) : (
                          <span className="text-slate-400">0</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-emerald-600">
                        {lga.completion_rate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
            <div className="mb-3 flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-sky-600" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Latest Field Supervision Logs
              </h2>
            </div>
            <div className="space-y-3">
              {recentInspections.length === 0 ? (
                <p className="text-xs text-slate-500">No field inspections synced yet.</p>
              ) : (
                recentInspections.map((ins) => (
                  <div
                    key={ins.id}
                    className="rounded-lg border border-slate-100 p-3 text-xs dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                        {ins.site_code}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          ins.compliance_status === 'compliant'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {ins.compliance_status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="mt-1 font-medium text-slate-900 dark:text-white">{ins.site_name}</p>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                      <span>
                        {ins.lga} &bull; {ins.inspector}
                      </span>
                      <span>
                        {ins.progress_pct}% &bull; {ins.inspected_at}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
