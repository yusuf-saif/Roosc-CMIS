import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { useRole } from '@/hooks/use-role';
import { type BreadcrumbItem } from '@/types';
import { Search, UserPlus, Users } from 'lucide-react';

interface UserRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  organization: string;
  roles: string[];
  is_active: boolean;
  created_at: string;
}

interface OrgOption {
  id: number;
  name: string;
  type: string;
}

interface Props {
  users: UserRow[];
  roles: string[];
  organizations: OrgOption[];
  filters: { search?: string; role?: string };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'GIS Command Center', href: '/dashboard' },
  { title: 'ROOSC Staff & Stakeholder Roles', href: '/users' },
];

export default function UsersIndex({ users, roles, organizations, filters }: Props) {
  const { hasRole } = useRole();
  const canManageUsers = hasRole('system_admin', 'project_coordinator');

  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState(filters.search ?? '');
  const [roleFilter, setRoleFilter] = useState(filters.role ?? '');

  const form = useForm({
    name: '',
    email: '',
    phone: '',
    organization_id: '',
    role: roles[0] ?? 'project_engineer',
    password: 'Password@2026',
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    form.post('/users', {
      onSuccess: () => {
        form.reset('name', 'email', 'phone');
        setShowCreate(false);
      },
    });
  };

  const applyFilter = (overrides: Record<string, string> = {}) => {
    router.get('/users', { search, role: roleFilter, ...overrides }, { preserveState: true, replace: true });
  };

  const updateUserRole = (user: UserRow, newRole: string, isActive: boolean) => {
    router.patch(`/users/${user.id}`, { role: newRole, is_active: isActive }, { preserveScroll: true });
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="ROOSC Staff & Stakeholder Roles — Kaduna ROOSC CMIS" />

      <div className="flex flex-col gap-6 p-4 md:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              ROOSC Staff, LGA Focal Persons &amp; Stakeholder Accounts
            </h1>
            <p className="text-xs text-slate-500">
              Onboard SPIU engineers, quantity surveyors, safeguards specialists, consultants, and contractors across all 12 ToR roles.
            </p>
          </div>
          {canManageUsers && (
            <button
              type="button"
              onClick={() => setShowCreate(!showCreate)}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
            >
              <UserPlus className="h-4 w-4" />
              {showCreate ? 'Close Form' : 'Add Staff / Stakeholder'}
            </button>
          )}
        </div>

        {canManageUsers && showCreate && (
          <form
            onSubmit={handleCreate}
            className="space-y-4 rounded-xl border border-sky-200 bg-sky-50/40 p-5 text-xs dark:border-sky-900/50 dark:bg-slate-900"
          >
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Users className="h-4 w-4 text-sky-600" /> Provision New User Account
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block font-medium">Full Name</label>
                <input
                  type="text"
                  placeholder="Engr. Amina Suleiman"
                  value={form.data.name}
                  onChange={(e) => form.setData('name', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block font-medium">Official Email</label>
                <input
                  type="email"
                  placeholder="amina.suleiman@roosc.kd.gov.ng"
                  value={form.data.email}
                  onChange={(e) => form.setData('email', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  required
                />
                {form.errors.email && <p className="mt-1 text-rose-600">{form.errors.email}</p>}
              </div>

              <div>
                <label className="mb-1 block font-medium">Phone Number</label>
                <input
                  type="text"
                  placeholder="+234 803 000 0000"
                  value={form.data.phone}
                  onChange={(e) => form.setData('phone', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block font-medium">ToR System Role (RBAC)</label>
                <select
                  value={form.data.role}
                  onChange={(e) => form.setData('role', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                >
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {r.replace(/_/g, ' ').toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-medium">Organization / Firm Affiliation</label>
                <select
                  value={form.data.organization_id}
                  onChange={(e) => form.setData('organization_id', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="">Kaduna State SPIU / Ministry Staff</option>
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name} ({org.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-medium">Temporary Password</label>
                <input
                  type="text"
                  value={form.data.password}
                  onChange={(e) => form.setData('password', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-950"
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
                {form.processing ? 'Provisioning...' : 'Create Staff / Stakeholder Account'}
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
              placeholder="Search staff or stakeholder name or email..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              applyFilter({ role: e.target.value });
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="">All 12 ToR Roles</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r.replace(/_/g, ' ').toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Users Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Name &amp; Email</th>
                  <th className="px-4 py-3 font-semibold">Affiliation</th>
                  <th className="px-4 py-3 font-semibold">Assigned ToR Role</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => {
                  const currentRole = u.roles[0] ?? 'donor_observer';
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 dark:text-white">{u.name}</p>
                        <p className="text-[11px] text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.organization}</td>
                      <td className="px-4 py-3">
                        {canManageUsers ? (
                          <select
                            value={currentRole}
                            onChange={(e) => updateUserRole(u, e.target.value, u.is_active)}
                            className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold uppercase dark:border-slate-700 dark:bg-slate-950"
                          >
                            {roles.map((r) => (
                              <option key={r} value={r}>
                                {r.replace(/_/g, ' ')}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="rounded bg-sky-50 px-2 py-0.5 text-[11px] font-semibold uppercase text-sky-800">
                            {currentRole.replace(/_/g, ' ')}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {canManageUsers ? (
                          <button
                            type="button"
                            onClick={() => updateUserRole(u, currentRole, !u.is_active)}
                            className={`rounded px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                              u.is_active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {u.is_active ? 'Active' : 'Suspended'}
                          </button>
                        ) : (
                          <span className="text-[11px]">{u.is_active ? 'Active' : 'Suspended'}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
