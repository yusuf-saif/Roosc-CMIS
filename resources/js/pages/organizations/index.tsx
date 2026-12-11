import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { useRole } from '@/hooks/use-role';
import { type BreadcrumbItem } from '@/types';
import { Briefcase, PlusCircle, Search } from 'lucide-react';

interface OrgRow {
  id: number;
  name: string;
  type: string;
  registration_number: string | null;
  contact_person: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  address: string | null;
  contracts_count: number;
  users_count: number;
}

interface Props {
  organizations: OrgRow[];
  filters: { search?: string; type?: string };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'GIS Command Center', href: '/dashboard' },
  { title: 'Contractors & Consultants', href: '/organizations' },
];

export default function OrganizationsIndex({ organizations, filters }: Props) {
  const { hasRole } = useRole();
  const canManageOrgs = hasRole('procurement_officer', 'project_coordinator');

  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState(filters.search ?? '');
  const [type, setType] = useState(filters.type ?? '');

  const form = useForm({
    name: '',
    type: 'contractor',
    registration_number: '',
    contact_person: '',
    contact_email: '',
    contact_phone: '',
    address: '',
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    form.post('/organizations', {
      onSuccess: () => {
        form.reset();
        setShowCreate(false);
      },
    });
  };

  const applyFilter = (overrides: Record<string, string> = {}) => {
    router.get('/organizations', { search, type, ...overrides }, { preserveState: true, replace: true });
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Contractors & Consultants Directory — Kaduna ROOSC CMIS" />

      <div className="flex flex-col gap-6 p-4 md:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Contractors, Consultants &amp; Partner Organizations
            </h1>
            <p className="text-xs text-slate-500">
              Onboard pre-qualified civil contractors and supervising engineering firms for Kaduna ROOSC contract awards.
            </p>
          </div>
          {canManageOrgs && (
            <button
              type="button"
              onClick={() => setShowCreate(!showCreate)}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
            >
              <PlusCircle className="h-4 w-4" />
              {showCreate ? 'Close Form' : 'Register Contractor / Firm'}
            </button>
          )}
        </div>

        {canManageOrgs && showCreate && (
          <form
            onSubmit={handleCreate}
            className="space-y-4 rounded-xl border border-sky-200 bg-sky-50/40 p-5 text-xs dark:border-sky-900/50 dark:bg-slate-900"
          >
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Briefcase className="h-4 w-4 text-sky-600" /> Register Organization
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block font-medium">Organization / Firm Name</label>
                <input
                  type="text"
                  placeholder="e.g. Zaria Civil & Structural Works Ltd"
                  value={form.data.name}
                  onChange={(e) => form.setData('name', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                />
                {form.errors.name && <p className="mt-1 text-rose-600">{form.errors.name}</p>}
              </div>

              <div>
                <label className="mb-1 block font-medium">Category</label>
                <select
                  value={form.data.type}
                  onChange={(e) => form.setData('type', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="contractor">Works Contractor</option>
                  <option value="consultant">Supervising Engineering Consultant</option>
                  <option value="spiu">Kaduna SPIU / Implementation Unit</option>
                  <option value="donor">Co-Financing Partner / Donor</option>
                  <option value="ministry">State Ministry / Agency</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-medium">CAC / RC Registration Number</label>
                <input
                  type="text"
                  placeholder="RC-1048291"
                  value={form.data.registration_number}
                  onChange={(e) => form.setData('registration_number', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <div>
                <label className="mb-1 block font-medium">Focal Contact Person</label>
                <input
                  type="text"
                  value={form.data.contact_person}
                  onChange={(e) => form.setData('contact_person', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Official Email</label>
                <input
                  type="email"
                  value={form.data.contact_email}
                  onChange={(e) => form.setData('contact_email', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Phone Number</label>
                <input
                  type="text"
                  value={form.data.contact_phone}
                  onChange={(e) => form.setData('contact_phone', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium">Office Address</label>
                <input
                  type="text"
                  value={form.data.address}
                  onChange={(e) => form.setData('address', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={form.processing}
                className="rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {form.processing ? 'Saving...' : 'Save Organization'}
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
              placeholder="Search firm name, RC number, or email..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              applyFilter({ type: e.target.value });
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="">All Categories</option>
            <option value="contractor">Works Contractors</option>
            <option value="consultant">Supervising Consultants</option>
            <option value="spiu">Kaduna SPIU</option>
            <option value="donor">Donors</option>
          </select>
        </div>

        {/* Directory Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Organization Name</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">RC / Reg #</th>
                  <th className="px-4 py-3 font-semibold">Contact Details</th>
                  <th className="px-4 py-3 text-right font-semibold">Active Contracts</th>
                  <th className="px-4 py-3 text-right font-semibold">Portal Users</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {organizations.map((org) => (
                  <tr key={org.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{org.name}</td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-sky-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                        {org.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500">{org.registration_number ?? '—'}</td>
                    <td className="px-4 py-3 text-[11px] text-slate-600 dark:text-slate-300">
                      {org.contact_person ?? '—'} {org.contact_email ? `(${org.contact_email})` : ''}
                    </td>
                    <td className="px-4 py-3 text-right font-bold">{org.contracts_count}</td>
                    <td className="px-4 py-3 text-right">{org.users_count}</td>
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
