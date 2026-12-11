import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { useRole } from '@/hooks/use-role';
import { type BreadcrumbItem } from '@/types';
import { FileSpreadsheet, PlusCircle, Upload } from 'lucide-react';

interface BoqItem {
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
}

interface Props {
  contract: {
    id: number;
    contract_number: string;
    package_code: string;
    title: string;
    funding_source: string;
    original_contract_sum: number;
    revised_contract_sum: number;
    advance_payment_percent: number;
    retention_percent: number;
    commencement_date: string;
    revised_completion_date: string;
    status: string;
    site: { id: number; site_code: string; name: string; lga: string };
    contractor: string;
    consultant: string;
    bills: {
      id: number;
      bill_number: string;
      title: string;
      subtotal_baseline: number;
      subtotal_revised: number;
      items: BoqItem[];
    }[];
  };
}

export default function ContractShow({ contract }: Props) {
  const { hasRole } = useRole();
  const canManageBoq = hasRole('quantity_surveyor', 'procurement_officer', 'project_engineer');
  const [showVoForm, setShowVoForm] = useState(false);

  const importForm = useForm<{ file: File | null; is_variation: boolean }>({
    file: null,
    is_variation: false,
  });

  const voForm = useForm({
    bill_number: 'BILL-VO',
    bill_title: 'Approved Variation Orders',
    item_code: '',
    description: '',
    unit: 'm2',
    revised_quantity: '',
    unit_rate: '',
  });

  const breadcrumbs: BreadcrumbItem[] = [
    { title: 'GIS Command Center', href: '/dashboard' },
    { title: 'Contracts & BOQs', href: '/contracts' },
    { title: contract.contract_number, href: `/contracts/${contract.id}` },
  ];

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importForm.data.file) return;
    importForm.post(`/contracts/${contract.id}/boq-import`, {
      forceFormData: true,
      onSuccess: () => importForm.reset('file'),
    });
  };

  const handleVoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    voForm.post(`/contracts/${contract.id}/variations`, {
      onSuccess: () => {
        voForm.reset('item_code', 'description', 'revised_quantity', 'unit_rate');
        setShowVoForm(false);
      },
    });
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`${contract.contract_number} — BOQ & Contract Details`} />

      <div className="flex flex-col gap-6 p-4 md:p-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <span className="font-mono text-xs font-bold text-sky-700 dark:text-sky-400">
                {contract.contract_number} &bull; {contract.package_code}
              </span>
              <h1 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{contract.title}</h1>
              <p className="mt-1 text-xs text-slate-500">
                {contract.site.name} ({contract.site.lga} LGA) &bull; Contractor: <strong>{contract.contractor}</strong> &bull; Donor: <strong>{contract.funding_source}</strong>
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800">
                <span className="block text-[11px] text-slate-500">Original Sum</span>
                <strong className="text-sm">₦{contract.original_contract_sum.toLocaleString()}</strong>
              </div>
              <div className="rounded-lg bg-emerald-50 px-3 py-2 dark:bg-emerald-950/40">
                <span className="block text-[11px] text-emerald-700">Revised Sum</span>
                <strong className="text-sm text-emerald-800 dark:text-emerald-300">
                  ₦{contract.revised_contract_sum.toLocaleString()}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* Excel BOQ Upload & Variation Order Controls (QS / Procurement / Engineer / Coordinator) */}
        {canManageBoq && (
          <div className="grid gap-4 lg:grid-cols-12">
            <form
              onSubmit={handleImport}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-8"
            >
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                  <FileSpreadsheet className="h-4 w-4 text-sky-600" /> Import Bill of Quantities (Excel / CSV)
                </h2>
                <a href="/contracts/boq-template" className="text-sky-600 hover:underline">
                  Download Template
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e) => importForm.setData('file', e.target.files?.[0] ?? null)}
                  className="rounded border border-slate-200 p-1.5 text-xs dark:border-slate-700"
                />
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={importForm.data.is_variation}
                    onChange={(e) => importForm.setData('is_variation', e.target.checked)}
                  />
                  Import as Variation Order (VO)
                </label>
                <button
                  type="submit"
                  disabled={importForm.processing || !importForm.data.file}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" /> {importForm.processing ? 'Importing...' : 'Upload BOQ'}
                </button>
              </div>
              {importForm.errors.file && (
                <p className="text-rose-600">{importForm.errors.file}</p>
              )}
            </form>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
              <div>
                <h2 className="font-semibold text-slate-900 dark:text-white">Variation Order (VO)</h2>
                <p className="mt-1 text-slate-500">
                  Add an approved variation line item directly without replacing baseline BOQ quantities.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowVoForm(!showVoForm)}
                className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 font-semibold text-white hover:bg-slate-800 dark:bg-sky-600"
              >
                <PlusCircle className="h-4 w-4" /> {showVoForm ? 'Close VO Form' : 'Add Variation Item'}
              </button>
            </div>
          </div>
        )}

        {canManageBoq && showVoForm && (
          <form
            onSubmit={handleVoSubmit}
            className="grid gap-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4 text-xs dark:border-amber-900/50 dark:bg-slate-900 sm:grid-cols-6"
          >
            <input
              type="text"
              placeholder="Item Code (e.g. VO-01)"
              value={voForm.data.item_code}
              onChange={(e) => voForm.setData('item_code', e.target.value)}
              className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
              required
            />
            <input
              type="text"
              placeholder="Work Item Description"
              value={voForm.data.description}
              onChange={(e) => voForm.setData('description', e.target.value)}
              className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950 sm:col-span-2"
              required
            />
            <input
              type="text"
              placeholder="Unit (m2, m3, nr)"
              value={voForm.data.unit}
              onChange={(e) => voForm.setData('unit', e.target.value)}
              className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
              required
            />
            <input
              type="number"
              step="0.001"
              placeholder="Quantity"
              value={voForm.data.revised_quantity}
              onChange={(e) => voForm.setData('revised_quantity', e.target.value)}
              className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
              required
            />
            <div className="flex gap-2">
              <input
                type="number"
                step="0.01"
                placeholder="Unit Rate (₦)"
                value={voForm.data.unit_rate}
                onChange={(e) => voForm.setData('unit_rate', e.target.value)}
                className="w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                required
              />
              <button
                type="submit"
                disabled={voForm.processing}
                className="rounded bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {/* BOQ Bills & Line Items */}
        {contract.bills.map((bill) => (
          <div
            key={bill.id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between bg-slate-50 px-4 py-3 text-xs dark:bg-slate-800">
              <div>
                <span className="font-mono font-bold text-sky-700 dark:text-sky-400">{bill.bill_number}</span>
                <span className="ml-2 font-semibold text-slate-900 dark:text-white">{bill.title}</span>
              </div>
              <span className="font-bold">Subtotal: ₦{bill.subtotal_revised.toLocaleString()}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 text-slate-500 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-2">Code</th>
                    <th className="px-4 py-2">Description</th>
                    <th className="px-4 py-2">Unit</th>
                    <th className="px-4 py-2 text-right">Baseline Qty</th>
                    <th className="px-4 py-2 text-right">Revised Qty</th>
                    <th className="px-4 py-2 text-right">Rate (₦)</th>
                    <th className="px-4 py-2 text-right">Revised Amount (₦)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {bill.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-2 font-mono font-medium">
                        {item.item_code}
                        {item.is_variation_item && (
                          <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            VO
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2">{item.description}</td>
                      <td className="px-4 py-2">{item.unit}</td>
                      <td className="px-4 py-2 text-right text-slate-500">{item.baseline_quantity}</td>
                      <td className="px-4 py-2 text-right font-medium">{item.revised_quantity}</td>
                      <td className="px-4 py-2 text-right">{item.unit_rate.toLocaleString()}</td>
                      <td className="px-4 py-2 text-right font-semibold">
                        ₦{item.revised_amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
