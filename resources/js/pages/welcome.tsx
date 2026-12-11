import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
  ArrowRight,
  Banknote,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Globe2,
  ShieldCheck,
} from 'lucide-react';

interface PageProps {
  auth?: {
    user?: { id: number; name: string } | null;
  };
}

const demoRoles = [
  { role: 'Project Coordinator (SPIU)', email: 'coordinator@roosc.kd.gov.ng', scope: 'Full Portfolio, IPC Certification & Donor Reporting' },
  { role: 'Project Engineer', email: 'engineer@roosc.kd.gov.ng', scope: '272 Sites, QS Checks & Field Inspection Verification' },
  { role: 'E&S Safeguards Specialist', email: 'safeguards@roosc.kd.gov.ng', scope: 'Environmental/Social Audits & NCR Closure' },
  { role: 'Quantity Surveyor', email: 'qs@roosc.kd.gov.ng', scope: 'BOQ Ingestion, Variation Orders & IPC Valuation Audit' },
  { role: 'Supervising Consultant', email: 'consultant@roosc.kd.gov.ng', scope: 'Offline Field Supervision & Stage-1 IPC Verification' },
  { role: 'Works Contractor', email: 'contractor@roosc.kd.gov.ng', scope: 'IPC Valuation Claims & NCR Rectification Logs' },
];

export default function Welcome() {
  const { auth } = usePage<PageProps>().props;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Head title="Kaduna State ROOSC-CMIS (NGA-1039) — Construction Management Information System" />

      {/* Top Navigation */}
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                KADUNA STATE ROOSC-CMIS
              </span>
              <span className="block text-[11px] font-medium text-sky-700 dark:text-sky-400">
                Reaching Out-of-School Children Project (NGA-1039)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {auth?.user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-700"
              >
                Open Command Center <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-700"
              >
                Sign In to Portal <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800 dark:border-sky-900 dark:bg-sky-950/60 dark:text-sky-300">
              <Globe2 className="h-3.5 w-3.5" /> Kaduna State Ministry of Education &bull; SPIU Infrastructure Portal
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Real-Time GIS, Financial &amp; Safeguards Supervision for{' '}
              <span className="text-sky-600">272 School Infrastructure Sites</span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              End-to-end Construction Management Information System governing 102 new school builds and 170 school rehabilitations across all 23 Local Government Areas of Kaduna State—co-financed by IsDB, GPE, Kuwait Fund, UNICEF, Education Above All (EAA), and Save the Children.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={auth?.user ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-sky-700"
              >
                {auth?.user ? 'Launch GIS Command Center' : 'Access Stakeholder Workspace'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Portfolio Pillars */}
            <div className="grid gap-3 pt-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <Building2 className="h-5 w-5 text-sky-600" />
                <p className="mt-2 text-lg font-extrabold">272 Sites</p>
                <p className="text-[11px] text-slate-500">102 New Schools &amp; 170 Rehabs across 23 LGAs</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <Banknote className="h-5 w-5 text-emerald-600" />
                <p className="mt-2 text-lg font-extrabold">IPC Engine</p>
                <p className="text-[11px] text-slate-500">5-tier valuation, retention caps &amp; PDF certificates</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <ClipboardCheck className="h-5 w-5 text-amber-600" />
                <p className="mt-2 text-lg font-extrabold">Offline PWA</p>
                <p className="text-[11px] text-slate-500">IndexedDB field sync, ≤500m GPS geofence &amp; NCRs</p>
              </div>
            </div>
          </div>

          {/* Stakeholder Evaluation Directory */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  ToR Stakeholder Evaluation Accounts
                </h2>
                <p className="text-[11px] text-slate-500">
                  Seeded demo credentials (Password: <code className="font-mono font-bold text-sky-700">password</code>)
                </p>
              </div>
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              {demoRoles.map((item) => (
                <div
                  key={item.email}
                  className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{item.role}</span>
                    <span className="font-mono text-[11px] text-sky-700 dark:text-sky-400">
                      {item.email}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">{item.scope}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
