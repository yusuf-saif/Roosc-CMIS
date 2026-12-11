import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { useRole } from '@/hooks/use-role';
import { type BreadcrumbItem } from '@/types';
import { FileSpreadsheet, PlusCircle, Search } from 'lucide-react';

interface ContractRow {
  id: number;
  contract_number: string;
  package_code: string;
  title: string;
  site_code: string;
  site_name: string;
  lga: string;
  contractor: string;
  consultant: string;
  funding_source: string;
  original_contract_sum: number;
  revised_contract_sum: number;
  status: string;
  bills_count: number;
}

interface SiteOption {
  id: number;
  site_code: string;
  name: string;
  lga: string;
  intervention_type: string;
}

interface OrgOption {
  id: number;
  name: string;
}

interface Props {
  contracts: {
    data: ContractRow[];
    total: number;
  };
  availableSites: SiteOption[];
  contractors: OrgOption[];
  consultants: OrgOption[];
  fundingSources: string[];
  filters: { search?: string; funding_source?: string };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'GIS Command Center', href: '/dashboard' },
  { title: 'Works Contracts & BOQs', href: '/contracts' },
];

export default function ContractsIndex({
  contracts,
  availableSites,
  contractors,
  consultants,
  fundingSources,
  filters,
}: Props) {
  const { hasRole } = useRole();
  const canAwardContract = hasRole('procurement_officer', 'project_coordinator');

  const [showAwardForm, setShowAwardForm] = useState(false);
  const [search, setSearch] = useState(filters.search ?? '');
  const [funding, setFunding] = useState(filters.funding_source ?? '');

  const form = useForm({
    contract_number: `KD/ROOSC/2026/${String(contracts.total + 1).padStart(3, '0')}`,
    package_code: 'LOT-KD-2026',
    title: '',
    site_id: availableSites[0]?.id ? String(availableSites[0].id) : '',
    contractor_id: contractors[0]?.id ? String(contractors[0].id) : '',
    consultant_id: consultants[0]?.id ? String(consultants[0].id) : '',
    funding_source: fundingSources[0] ?? 'IsDB',
    original_contract_sum: '',
    advance_payment_percent: '15',
    retention_percent: '5',
    commencement_date: new Date().toISOString().slice(0, 10),
    original_completion_date: new Date(Date.now() + 240 * 86400000).toISOString().slice(0, 10),
  });

  const applyFilter = (overrides: Record<string, string> = {}) => {
    router.get(
      '/contracts',
      { search, funding_source: funding, ...overrides },
      { preserveState: true, replace: true }
    );
  };

  const handleAwardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    form.post('/contracts', {
      onSuccess: () => {
        setShowAwardForm(false);
      },
    });
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Works Contracts & BOQs — Kaduna ROOSC CMIS" />

      <div className="flex flex-col gap-6 p-4 md:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Works Contracts &amp; Bills of Quantities (BOQ)
            </h1>
            <p className="text-xs text-slate-500">
              {contracts.total} awarded construction lots across IsDB, GPE, Kuwait Fund, UNICEF, EAA &amp; Save the Children.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="/contracts/boq-template"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" /> BOQ Template (.xlsx)
            </a>
            {canAwardContract && (
              <button
                type="button"
                onClick={() => setShowAwardForm(!showAwardForm)}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
              >
                <PlusCircle className="h-4 w-4" />
                {showAwardForm ? 'Close Award Form' : 'Award New Contract'}
              </button>
            )}
          </div>
        </div>

        {/* Award & Assign Contract Form */}
        {canAwardContract && showAwardForm && (
          <form
            onSubmit={handleAwardSubmit}
            className="space-y-4 rounded-xl border border-sky-200 bg-sky-50/40 p-5 text-xs shadow-sm dark:border-sky-900/50 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Award &amp; Assign Works Contract to Contractor
              </h2>
              <span className="text-[11px] text-slate-500">
                {availableSites.length} unassigned school sites available
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <div>
                <label className="mb-1 block font-medium">Contract Reference #</label>
                <input
                  type="text"
                  value={form.data.contract_number}
                  onChange={(e) => form.setData('contract_number', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                />
                {form.errors.contract_number && (
                  <p className="mt-1 text-rose-600">{form.errors.contract_number}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block font-medium">Contract Scope Title</label>
                <input
                  type="text"
                  placeholder="e.g. Construction of 6-Classroom Block, VIP Latrines & Perimeter Fence"
                  value={form.data.title}
                  onChange={(e) => form.setData('title', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block font-medium">Donor Funding Window</label>
                <select
                  value={form.data.funding_source}
                  onChange={(e) => form.setData('funding_source', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                >
                  {fundingSources.map((src) => (
                    <option key={src} value={src}>{src}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block font-medium">Target School Site</label>
                <select
                  value={form.data.site_id}
                  onChange={(e) => form.setData('site_id', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                >
                  <option value="">Select unassigned school site...</option>
                  {availableSites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.site_code} — {s.name} ({s.lga})
                    </option>
                  ))}
                </select>
                {form.errors.site_id && <p className="mt-1 text-rose-600">{form.errors.site_id}</p>}
              </div>

              <div>
                <label className="mb-1 block font-medium">Assigned Works Contractor</label>
                <select
                  value={form.data.contractor_id}
                  onChange={(e) => form.setData('contractor_id', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                >
                  <option value="">Select contractor...</option>
                  {contractors.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-medium">Supervising Engineering Consultant</label>
                <select
                  value={form.data.consultant_id}
                  onChange={(e) => form.setData('consultant_id', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="">Select consultant...</option>
                  {consultants.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-5">
              <div>
                <label className="mb-1 block font-medium">Original Contract Sum (₦)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="45000000.00"
                  value={form.data.original_contract_sum}
                  onChange={(e) => form.setData('original_contract_sum', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Advance Payment (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={form.data.advance_payment_percent}
                  onChange={(e) => form.setData('advance_payment_percent', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Retention Cap (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={form.data.retention_percent}
                  onChange={(e) => form.setData('retention_percent', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Commencement Date</label>
                <input
                  type="date"
                  value={form.data.commencement_date}
                  onChange={(e) => form.setData('commencement_date', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Completion Date</label>
                <input
                  type="date"
                  value={form.data.original_completion_date}
                  onChange={(e) => form.setData('original_completion_date', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={form.processing}
                className="rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {form.processing ? 'Awarding Contract...' : 'Confirm Award & Open BOQ'}
              </button>
            </div>
          </form>
        )}

        {/* Filter Bar */}
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && applyFilter()}
              placeholder="Search contract number, school site, or title..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <select
            value={funding}
            onChange={(e) => {
              setFunding(e.target.value);
              applyFilter({ funding_source: e.target.value });
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="">All Donor Funding Windows</option>
            {fundingSources.map((src) => (
              <option key={src} value={src}>{src}</option>
            ))}
          </select>
        </div>

        {/* Contracts Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Contract #</th>
                  <th className="px-4 py-3 font-semibold">School Site &amp; LGA</th>
                  <th className="px-4 py-3 font-semibold">Contractor</th>
                  <th className="px-4 py-3 font-semibold">Donor</th>
                  <th className="px-4 py-3 text-right font-semibold">Original Sum (₦)</th>
                  <th className="px-4 py-3 text-right font-semibold">Revised Sum (₦)</th>
                  <th className="px-4 py-3 text-right font-semibold">BOQ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {contracts.data.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono font-semibold text-sky-700 dark:text-sky-400">
                      <Link href={`/contracts/${c.id}`} className="hover:underline">
                        {c.contract_number}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-white">{c.site_name}</p>
                      <p className="text-[11px] text-slate-500">
                        {c.site_code} &bull; {c.lga}
                      </p>
                    </td>
                    <td className="px-4 py-3">{c.contractor}</td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                        {c.funding_source}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">
                      ₦{c.original_contract_sum.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      ₦{c.revised_contract_sum.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/contracts/${c.id}`}
                        className="rounded bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-slate-700 dark:bg-sky-600"
                      >
                        Manage BOQ ({c.bills_count})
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
