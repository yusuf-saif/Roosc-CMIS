import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { FileSpreadsheet, Search } from 'lucide-react';

interface ContractRow {
  id: number;
  contract_number: string;
  package_code: string;
  title: string;
  site_code: string;
  site_name: string;
  lga: string;
  contractor: string;
  funding_source: string;
  original_contract_sum: number;
  revised_contract_sum: number;
  variation_delta: number;
  boq_items_count: number;
  ipcs_count: number;
  status: string;
}

interface Props {
  contracts: {
    data: ContractRow[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
  };
  filters: { search?: string; funding_source?: string };
  fundingSources: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'GIS Command Center', href: '/dashboard' },
  { title: 'Contracts & BOQs', href: '/contracts' },
];

export default function ContractsIndex({ contracts, filters, fundingSources }: Props) {
  const [search, setSearch] = useState(filters.search ?? '');
  const [fundingSource, setFundingSource] = useState(filters.funding_source ?? '');

  const filter = (overrides: Record<string, string> = {}) => {
    router.get('/contracts', { search, funding_source: fundingSource, ...overrides }, { preserveState: true, replace: true });
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Contracts & BOQ Management — Kaduna ROOSC CMIS" />

      <div className="flex flex-col gap-5 p-4 md:p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Works Contracts &amp; Bills of Quantities ({contracts.total})
            </h1>
            <p className="text-xs text-slate-500">
              Manage contract lots, upload Excel BOQs, and track Variation Orders across donor funding windows
            </p>
          </div>
          <a
            href="/contracts/boq-template"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" /> Download BOQ CSV/Excel Template
          </a>
        </div>

        <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && filter()}
              placeholder="Search contract number, title, or contractor..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <select
            value={fundingSource}
            onChange={(e) => {
              setFundingSource(e.target.value);
              filter({ funding_source: e.target.value });
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="">All Donor Funding Windows</option>
            {fundingSources.map((src) => (
              <option key={src} value={src}>{src}</option>
            ))}
          </select>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Contract / Lot</th>
                  <th className="px-4 py-3 font-semibold">School Site</th>
                  <th className="px-4 py-3 font-semibold">Contractor</th>
                  <th className="px-4 py-3 font-semibold">Donor</th>
                  <th className="px-4 py-3 text-right font-semibold">Revised Sum (₦)</th>
                  <th className="px-4 py-3 text-center font-semibold">BOQ Items</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {contracts.data.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <p className="font-mono font-semibold text-sky-700 dark:text-sky-400">{c.contract_number}</p>
                      <p className="text-[11px] text-slate-500">{c.package_code}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-white">{c.site_name}</p>
                      <p className="text-[11px] text-slate-500">{c.site_code} &bull; {c.lga}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{c.contractor}</td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-medium dark:bg-slate-800">
                        {c.funding_source}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      ₦{c.revised_contract_sum.toLocaleString()}
                      {c.variation_delta !== 0 && (
                        <span className="block text-[10px] text-amber-600">
                          VO: {c.variation_delta > 0 ? '+' : ''}₦{c.variation_delta.toLocaleString()}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">{c.boq_items_count}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/contracts/${c.id}`}
                        className="rounded-md bg-sky-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-sky-700"
                      >
                        Open BOQ
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
