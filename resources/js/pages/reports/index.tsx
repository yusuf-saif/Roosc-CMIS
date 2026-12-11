import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { FileDown, FileSpreadsheet, ShieldCheck } from 'lucide-react';

interface DonorRow {
  funding_source: string;
  sites_count: number;
  original_sum: number;
  revised_sum: number;
  certified_sum: number;
  paid_sum: number;
  disbursement_rate: number;
}

interface AuditRow {
  id: number;
  description: string;
  subject_type: string;
  subject_id: number;
  causer: string;
  properties: Record<string, unknown>;
  created_at: string;
}

interface Props {
  donorMatrix: DonorRow[];
  lgas: { id: number; name: string }[];
  fundingSources: string[];
  auditLogs: AuditRow[];
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'GIS Command Center', href: '/dashboard' },
  { title: 'Donor Reporting & Audit Trail', href: '/reports' },
];

export default function ReportsIndex({ donorMatrix, lgas, fundingSources, auditLogs }: Props) {
  const [selectedDonor, setSelectedDonor] = useState('');
  const [selectedLga, setSelectedLga] = useState('');

  const buildQuery = () => {
    const params = new URLSearchParams();
    if (selectedDonor) params.set('funding_source', selectedDonor);
    if (selectedLga) params.set('lga_id', selectedLga);
    const qs = params.toString();
    return qs ? `?${qs}` : '';
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Donor Reporting & Audit Trail — Kaduna ROOSC CMIS" />

      <div className="flex flex-col gap-6 p-4 md:p-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Donor Portfolio Reporting &amp; Immutable Audit Trail
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Generate co-financier Excel workbooks (IsDB, GPE, Kuwait Fund, UNICEF, EAA, Save the Children) and Kaduna State Executive PDF briefs.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            <select
              value={selectedDonor}
              onChange={(e) => setSelectedDonor(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="">All Co-Financiers</option>
              {fundingSources.map((src) => (
                <option key={src} value={src}>{src}</option>
              ))}
            </select>

            <select
              value={selectedLga}
              onChange={(e) => setSelectedLga(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="">All 23 Kaduna LGAs</option>
              {lgas.map((lga) => (
                <option key={lga.id} value={lga.id}>{lga.name}</option>
              ))}
            </select>

            <a
              href={`/reports/export-excel${buildQuery()}`}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <FileSpreadsheet className="h-4 w-4" /> Export Donor Excel (.xlsx)
            </a>

            <a
              href={`/reports/export-pdf${buildQuery()}`}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
            >
              <FileDown className="h-4 w-4" /> Export Executive Brief (.pdf)
            </a>
          </div>
        </div>

        {/* Donor Matrix */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Co-Financier Commitment &amp; Disbursement Reconciliation
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Donor Window</th>
                  <th className="px-4 py-3 text-right font-semibold">School Lots</th>
                  <th className="px-4 py-3 text-right font-semibold">Original Commitment (₦)</th>
                  <th className="px-4 py-3 text-right font-semibold">Revised Commitment (₦)</th>
                  <th className="px-4 py-3 text-right font-semibold">Net Certified (₦)</th>
                  <th className="px-4 py-3 text-right font-semibold">Disbursed / Paid (₦)</th>
                  <th className="px-4 py-3 text-right font-semibold">Disbursement %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {donorMatrix.map((row) => (
                  <tr key={row.funding_source}>
                    <td className="px-4 py-3 font-bold text-sky-700 dark:text-sky-400">
                      {row.funding_source}
                    </td>
                    <td className="px-4 py-3 text-right">{row.sites_count}</td>
                    <td className="px-4 py-3 text-right">₦{row.original_sum.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right font-semibold">₦{row.revised_sum.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">₦{row.certified_sum.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                      ₦{row.paid_sum.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right font-bold">{row.disbursement_rate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Spatie Activity Audit Stream */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Fiduciary &amp; Engineering Audit Log (Spatie Activitylog)
            </h2>
          </div>
          <div className="space-y-2 text-xs">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2 dark:border-slate-800"
              >
                <div>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold dark:bg-slate-800">
                    {log.subject_type} #{log.subject_id}
                  </span>
                  <span className="ml-2 font-medium capitalize">{log.description}</span>
                  <span className="ml-2 text-slate-500">by {log.causer}</span>
                </div>
                <span className="text-[11px] text-slate-400">{log.created_at}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
