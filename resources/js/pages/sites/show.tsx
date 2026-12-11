import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { AlertTriangle, CheckCircle2, FileSpreadsheet, MapPin } from 'lucide-react';

interface SiteDetailProps {
  site: {
    id: number;
    site_code: string;
    name: string;
    lga: string;
    senatorial_zone: string;
    intervention_type: string;
    latitude: number;
    longitude: number;
    status: string;
    contract: {
      id: number;
      contract_number: string;
      package_code: string;
      title: string;
      funding_source: string;
      contractor: string;
      consultant: string;
      original_contract_sum: number;
      revised_contract_sum: number;
      commencement_date: string;
      revised_completion_date: string;
      status: string;
      bills: {
        id: number;
        bill_number: string;
        title: string;
        items: {
          id: number;
          item_code: string;
          description: string;
          unit: string;
          baseline_quantity: number;
          revised_quantity: number;
          unit_rate: number;
          baseline_amount: number;
          revised_amount: number;
          is_variation_item: boolean;
        }[];
      }[];
      ipcs: {
        id: number;
        ipc_number: number;
        valuation_date: string;
        current_gross_amount: number;
        net_payable_amount: number;
        certified_amount: number;
        status: string;
        submitter: string;
      }[];
    } | null;
    inspections: {
      id: number;
      inspected_at: string;
      inspector: string;
      compliance_status: string;
      progress_pct: number;
      overall_remarks: string;
    }[];
    ncrs: {
      id: number;
      ncr_number: string;
      severity: string;
      defect_description: string;
      required_corrective_action: string;
      target_closure_date: string;
      status: string;
    }[];
  };
}

export default function SiteShow({ site }: SiteDetailProps) {
  const breadcrumbs: BreadcrumbItem[] = [
    { title: 'GIS Command Center', href: '/dashboard' },
    { title: 'School Sites', href: '/sites' },
    { title: site.site_code, href: `/sites/${site.id}` },
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`${site.site_code} — ${site.name}`} />

      <div className="flex flex-col gap-6 p-4 md:p-6">
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono font-bold text-sky-700 dark:text-sky-400">{site.site_code}</span>
              <span className="rounded bg-slate-100 px-2 py-0.5 capitalize dark:bg-slate-800">
                {site.intervention_type.replace('_', ' ')}
              </span>
              <span className="rounded bg-sky-100 px-2 py-0.5 font-semibold uppercase text-sky-800">
                {site.status.replace('_', ' ')}
              </span>
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{site.name}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-sky-600" />
              {site.lga} LGA ({site.senatorial_zone}) &bull; GPS: {site.latitude}, {site.longitude}
            </p>
          </div>

          {site.contract && (
            <Link
              href={`/contracts/${site.contract.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
            >
              <FileSpreadsheet className="h-4 w-4" /> Manage Contract &amp; BOQ
            </Link>
          )}
        </div>

        {site.contract && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-slate-500">Contract Reference</p>
              <p className="mt-1 font-mono text-sm font-bold">{site.contract.contract_number}</p>
              <p className="mt-0.5 text-sky-700">Donor: {site.contract.funding_source}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-slate-500">Contractor &amp; Consultant</p>
              <p className="mt-1 font-semibold">{site.contract.contractor}</p>
              <p className="mt-0.5 text-slate-500">Sup: {site.contract.consultant}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-slate-500">Revised Contract Sum</p>
              <p className="mt-1 text-sm font-bold text-emerald-700">
                ₦{site.contract.revised_contract_sum.toLocaleString()}
              </p>
              <p className="mt-0.5 text-slate-500">
                Orig: ₦{site.contract.original_contract_sum.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-slate-500">Contract Timeline</p>
              <p className="mt-1 font-semibold">Start: {site.contract.commencement_date}</p>
              <p className="mt-0.5 text-slate-500">End: {site.contract.revised_completion_date}</p>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Inspections */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Field Inspection History
            </h2>
            <div className="space-y-3 text-xs">
              {site.inspections.length === 0 ? (
                <p className="text-slate-500">No field inspections recorded yet.</p>
              ) : (
                site.inspections.map((ins) => (
                  <div key={ins.id} className="rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                    <div className="flex justify-between font-semibold">
                      <span>{ins.inspector}</span>
                      <span className="text-sky-600">{ins.progress_pct}% Complete</span>
                    </div>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{ins.overall_remarks}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{ins.inspected_at}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* NCRs */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <AlertTriangle className="h-4 w-4 text-rose-600" /> Non-Conformance Reports (NCRs)
            </h2>
            <div className="space-y-3 text-xs">
              {site.ncrs.length === 0 ? (
                <p className="text-slate-500">No open or historical NCR defects on this site.</p>
              ) : (
                site.ncrs.map((ncr) => (
                  <div key={ncr.id} className="rounded-lg border border-rose-100 bg-rose-50/40 p-3 dark:border-rose-900/40 dark:bg-rose-950/20">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-rose-700">{ncr.ncr_number}</span>
                      <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-rose-800">
                        {ncr.severity} &bull; {ncr.status}
                      </span>
                    </div>
                    <p className="mt-1 font-medium">{ncr.defect_description}</p>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">
                      Action: {ncr.required_corrective_action} (Due: {ncr.target_closure_date})
                    </p>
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
