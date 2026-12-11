import React, { useMemo, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { useRole } from '@/hooks/use-role';
import { type BreadcrumbItem } from '@/types';
import { Banknote, CheckCircle2, FileDown, PlusCircle, Search } from 'lucide-react';

interface IpcRow {
  id: number;
  ipc_number: number;
  valuation_date: string;
  contract_id: number;
  contract_number: string;
  site_code: string;
  site_name: string;
  lga: string;
  contractor: string;
  funding_source: string;
  cumulative_gross_amount: number;
  current_gross_amount: number;
  retention_deducted: number;
  advance_recovered: number;
  net_payable_amount: number;
  certified_amount: number;
  amount_paid: number;
  status: string;
  submitter: string;
  certifier: string | null;
}

interface ContractOption {
  id: number;
  contract_number: string;
  site_code: string;
  site_name: string;
  contractor: string;
  revised_contract_sum: number;
  retention_percent: number;
  advance_payment_percent: number;
  previous_cumulative_gross: number;
}

interface Props {
  ipcs: {
    data: IpcRow[];
    total: number;
  };
  contracts: ContractOption[];
  summary: {
    total_claimed: number;
    pending_certification: number;
    total_certified: number;
    total_paid: number;
  };
  filters: { status?: string; search?: string };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'GIS Command Center', href: '/dashboard' },
  { title: 'IPC Financial Valuations', href: '/ipcs' },
];

const statusBadge: Record<string, string> = {
  draft: 'bg-slate-100 text-slate-700',
  consultant_verified: 'bg-sky-100 text-sky-800',
  qs_checked: 'bg-indigo-100 text-indigo-800',
  certified: 'bg-amber-100 text-amber-800',
  paid: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
};

export default function IpcsIndex({ ipcs, contracts, summary, filters }: Props) {
  const { hasRole } = useRole();
  const canSubmitIpc = hasRole('contractor', 'supervising_consultant');
  const canVerifyConsultant = hasRole('supervising_consultant');
  const canCheckQs = hasRole('quantity_surveyor', 'project_engineer');
  const canCertify = hasRole('project_coordinator');
  const canMarkPaid = hasRole('finance_officer');

  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState(filters.search ?? '');
  const [status, setStatus] = useState(filters.status ?? '');

  const form = useForm({
    contract_id: contracts[0]?.id ? String(contracts[0].id) : '',
    valuation_date: new Date().toISOString().slice(0, 10),
    cumulative_gross_amount: '',
  });

  const selectedContract = useMemo(
    () => contracts.find((c) => String(c.id) === form.data.contract_id),
    [contracts, form.data.contract_id]
  );

  const previewCalc = useMemo(() => {
    if (!selectedContract || !form.data.cumulative_gross_amount) return null;
    const cum = parseFloat(form.data.cumulative_gross_amount) || 0;
    const prev = selectedContract.previous_cumulative_gross;
    const current = Math.max(0, cum - prev);
    const retention = current * (selectedContract.retention_percent / 100);
    const advance = current * (selectedContract.advance_payment_percent / 100);
    const net = Math.max(0, current - retention - advance);
    return { prev, current, retention, advance, net };
  }, [selectedContract, form.data.cumulative_gross_amount]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    form.post('/ipcs', {
      onSuccess: () => {
        form.reset('cumulative_gross_amount');
        setShowCreate(false);
      },
    });
  };

  const transitionIpc = (ipcId: number, action: string) => {
    router.post(`/ipcs/${ipcId}/transition`, { action }, { preserveScroll: true });
  };

  const applyFilter = (overrides: Record<string, string> = {}) => {
    router.get('/ipcs', { search, status, ...overrides }, { preserveState: true, replace: true });
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Interim Payment Certificates (IPCs) — Kaduna ROOSC CMIS" />

      <div className="flex flex-col gap-6 p-4 md:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Interim Payment Certificates &amp; Disbursement Pipeline
            </h1>
            <p className="text-xs text-slate-500">
              Multi-tier valuation workflow: Contractor Claim &rarr; Consultant Verification &rarr; QS Check &rarr; Certification &rarr; Payment
            </p>
          </div>
          {canSubmitIpc && (
            <button
              type="button"
              onClick={() => setShowCreate(!showCreate)}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
            >
              <PlusCircle className="h-4 w-4" /> {showCreate ? 'Close IPC Form' : 'Submit New IPC Valuation'}
            </button>
          )}
        </div>

        {/* Summary KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="text-slate-500">Total Gross Valuations Claimed</span>
            <p className="mt-1 text-lg font-bold">₦{summary.total_claimed.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="text-slate-500">Pending Certification Queue</span>
            <p className="mt-1 text-lg font-bold text-amber-600">₦{summary.pending_certification.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="text-slate-500">Total Net Certified</span>
            <p className="mt-1 text-lg font-bold text-sky-700">₦{summary.total_certified.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="text-slate-500">Total Disbursed / Paid</span>
            <p className="mt-1 text-lg font-bold text-emerald-600">₦{summary.total_paid.toLocaleString()}</p>
          </div>
        </div>

        {/* Create IPC Drawer */}
        {canSubmitIpc && showCreate && (
          <form
            onSubmit={handleCreate}
            className="space-y-4 rounded-xl border border-sky-200 bg-sky-50/40 p-5 text-xs dark:border-sky-900/50 dark:bg-slate-900"
          >
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Banknote className="h-4 w-4 text-sky-600" /> Draft New Interim Payment Certificate
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block font-medium">Select Contract / School Site</label>
                <select
                  value={form.data.contract_id}
                  onChange={(e) => form.setData('contract_id', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                >
                  {contracts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.contract_number} — {c.site_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-medium">Valuation Date</label>
                <input
                  type="date"
                  value={form.data.valuation_date}
                  onChange={(e) => form.setData('valuation_date', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block font-medium">
                  Cumulative Gross Valuation to Date (₦)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={form.data.cumulative_gross_amount}
                  onChange={(e) => form.setData('cumulative_gross_amount', e.target.value)}
                  placeholder={
                    selectedContract
                      ? `Must exceed ₦${selectedContract.previous_cumulative_gross.toLocaleString()}`
                      : '0.00'
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                />
                {form.errors.cumulative_gross_amount && (
                  <p className="mt-1 text-rose-600">{form.errors.cumulative_gross_amount}</p>
                )}
              </div>
            </div>

            {selectedContract && (
              <div className="grid gap-3 rounded-lg bg-white p-3 dark:bg-slate-950 sm:grid-cols-5">
                <div>
                  <span className="text-[11px] text-slate-500">Revised Contract Sum</span>
                  <p className="font-bold">₦{selectedContract.revised_contract_sum.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500">Previous Cumulative</span>
                  <p className="font-bold">₦{selectedContract.previous_cumulative_gross.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500">Current Gross</span>
                  <p className="font-bold text-sky-700">
                    ₦{(previewCalc?.current ?? 0).toLocaleString()}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500">Retention + Adv. Recovery</span>
                  <p className="font-bold text-amber-700">
                    -₦{((previewCalc?.retention ?? 0) + (previewCalc?.advance ?? 0)).toLocaleString()}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500">Est. Net Payable</span>
                  <p className="font-bold text-emerald-600">
                    ₦{(previewCalc?.net ?? 0).toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={form.processing}
                className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {form.processing ? 'Submitting...' : 'Submit IPC Claim'}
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
              placeholder="Search contract number, school site, or contractor..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              applyFilter({ status: e.target.value });
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="">All Workflow Stages</option>
            <option value="draft">Draft (Contractor Submitted)</option>
            <option value="consultant_verified">Consultant Verified</option>
            <option value="qs_checked">QS / Project Engineer Checked</option>
            <option value="certified">Certified for Payment</option>
            <option value="paid">Paid / Disbursed</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* IPC Ledger */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">IPC #</th>
                  <th className="px-4 py-3 font-semibold">Contract &amp; Site</th>
                  <th className="px-4 py-3 text-right font-semibold">Current Gross</th>
                  <th className="px-4 py-3 text-right font-semibold">Deductions</th>
                  <th className="px-4 py-3 text-right font-semibold">Net Payable</th>
                  <th className="px-4 py-3 font-semibold">Stage</th>
                  <th className="px-4 py-3 text-right font-semibold">Workflow &amp; Certificate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ipcs.data.map((ipc) => (
                  <tr key={ipc.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono font-bold text-sky-700 dark:text-sky-400">
                      IPC-{String(ipc.ipc_number).padStart(2, '0')}
                      <span className="block font-sans text-[11px] font-normal text-slate-500">
                        {ipc.valuation_date}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 dark:text-white">{ipc.site_name}</p>
                      <p className="text-[11px] text-slate-500">
                        {ipc.contract_number} &bull; {ipc.contractor} ({ipc.funding_source})
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      ₦{ipc.current_gross_amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right text-[11px] text-slate-500">
                      Ret: ₦{ipc.retention_deducted.toLocaleString()}
                      <br />
                      Adv: ₦{ipc.advance_recovered.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-emerald-700 dark:text-emerald-400">
                      ₦{ipc.net_payable_amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          statusBadge[ipc.status] ?? 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {ipc.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {ipc.status === 'draft' && canVerifyConsultant && (
                          <button
                            type="button"
                            onClick={() => transitionIpc(ipc.id, 'verify_consultant')}
                            className="rounded bg-sky-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-sky-700"
                          >
                            Verify (Consultant)
                          </button>
                        )}
                        {ipc.status === 'consultant_verified' && canCheckQs && (
                          <button
                            type="button"
                            onClick={() => transitionIpc(ipc.id, 'check_qs')}
                            className="rounded bg-indigo-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-indigo-700"
                          >
                            QS Check
                          </button>
                        )}
                        {ipc.status === 'qs_checked' && canCertify && (
                          <button
                            type="button"
                            onClick={() => transitionIpc(ipc.id, 'certify')}
                            className="inline-flex items-center gap-1 rounded bg-amber-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-amber-700"
                          >
                            <CheckCircle2 className="h-3 w-3" /> Certify
                          </button>
                        )}
                        {ipc.status === 'certified' && canMarkPaid && (
                          <button
                            type="button"
                            onClick={() => transitionIpc(ipc.id, 'mark_paid')}
                            className="rounded bg-emerald-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-700"
                          >
                            Record Payment
                          </button>
                        )}
                        <a
                          href={`/ipcs/${ipc.id}/pdf`}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                        >
                          <FileDown className="h-3 w-3 text-rose-600" /> PDF
                        </a>
                      </div>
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
