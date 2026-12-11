<?php

namespace App\Http\Controllers;

use App\Exports\PortfolioDonorReportExport;
use App\Models\Contract;
use App\Models\InterimPaymentCertificate;
use App\Models\Lga;
use App\Models\NonConformanceReport;
use App\Models\Site;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Spatie\Activitylog\Models\Activity;
use Spatie\LaravelPdf\Facades\Pdf;

class ReportExportController extends Controller
{
    public function index(Request $request): Response
    {
        $donorMatrix = Contract::select(
            'funding_source',
            DB::raw('count(*) as sites_count'),
            DB::raw('sum(original_contract_sum) as original_sum'),
            DB::raw('sum(revised_contract_sum) as revised_sum')
        )
            ->groupBy('funding_source')
            ->orderByDesc('revised_sum')
            ->get()
            ->map(function ($row) {
                $certified = (float) InterimPaymentCertificate::whereIn('status', ['certified', 'paid'])
                    ->whereHas('contract', fn ($q) => $q->where('funding_source', $row->funding_source))
                    ->sum('certified_amount');

                $paid = (float) InterimPaymentCertificate::where('status', 'paid')
                    ->whereHas('contract', fn ($q) => $q->where('funding_source', $row->funding_source))
                    ->sum('amount_paid');

                return [
                    'funding_source' => $row->funding_source,
                    'sites_count' => (int) $row->sites_count,
                    'original_sum' => (float) $row->original_sum,
                    'revised_sum' => (float) $row->revised_sum,
                    'certified_sum' => $certified,
                    'paid_sum' => $paid,
                    'disbursement_rate' => $row->revised_sum > 0
                        ? round(($paid / (float) $row->revised_sum) * 100, 1)
                        : 0,
                ];
            });

        $auditLogs = Activity::with('causer:id,name,email')
            ->latest()
            ->take(20)
            ->get()
            ->map(fn (Activity $act) => [
                'id' => $act->id,
                'description' => $act->description,
                'subject_type' => class_basename((string) $act->subject_type),
                'subject_id' => $act->subject_id,
                'causer' => $act->causer?->name ?? 'System / Seeder',
                'properties' => $act->properties?->get('attributes') ?? [],
                'created_at' => $act->created_at?->diffForHumans(),
            ]);

        return Inertia::render('reports/index', [
            'donorMatrix' => $donorMatrix,
            'lgas' => Lga::orderBy('name')->get(['id', 'name']),
            'fundingSources' => ['IsDB', 'GPE', 'Kuwait Fund', 'UNICEF', 'EAA', 'Save the Children'],
            'auditLogs' => $auditLogs,
        ]);
    }

    public function exportExcel(Request $request)
    {
        $funding = $request->string('funding_source')->value() ?: null;
        $lgaId = $request->integer('lga_id') ?: null;
        $suffix = $funding ? str_replace(' ', '-', strtolower($funding)) : 'all-donors';

        return Excel::download(
            new PortfolioDonorReportExport($funding, $lgaId),
            "ROOSC-NGA1039-Portfolio-Report-{$suffix}-" . now()->format('Y-m-d') . '.xlsx'
        );
    }

    public function exportExecutivePdf(Request $request)
    {
        $funding = $request->string('funding_source')->value() ?: null;

        $sitesQuery = Site::query();
        $contractsQuery = Contract::query();

        if ($funding) {
            $sitesQuery->whereHas('contract', fn ($q) => $q->where('funding_source', $funding));
            $contractsQuery->where('funding_source', $funding);
        }

        $stats = [
            'donor_filter' => $funding ?? 'All Co-Financing Partners (IsDB, GPE, Kuwait Fund, UNICEF, EAA, Save the Children)',
            'total_sites' => $sitesQuery->count(),
            'new_builds' => (clone $sitesQuery)->where('intervention_type', 'new_construction')->count(),
            'rehabilitations' => (clone $sitesQuery)->where('intervention_type', 'rehabilitation')->count(),
            'completed' => (clone $sitesQuery)->where('status', 'completed')->count(),
            'in_progress' => (clone $sitesQuery)->where('status', 'in_progress')->count(),
            'delayed' => (clone $sitesQuery)->where('status', 'delayed')->count(),
            'revised_contract_sum' => (float) $contractsQuery->sum('revised_contract_sum'),
            'certified_sum' => (float) InterimPaymentCertificate::whereIn('status', ['certified', 'paid'])
                ->when($funding, fn ($q) => $q->whereHas('contract', fn ($cq) => $cq->where('funding_source', $funding)))
                ->sum('certified_amount'),
            'paid_sum' => (float) InterimPaymentCertificate::where('status', 'paid')
                ->when($funding, fn ($q) => $q->whereHas('contract', fn ($cq) => $cq->where('funding_source', $funding)))
                ->sum('amount_paid'),
            'open_ncrs' => NonConformanceReport::where('status', '!=', 'verified_closed')->count(),
        ];

        $lgaRows = Lga::withCount([
            'sites',
            'sites as new_builds_count' => fn ($q) => $q->where('intervention_type', 'new_construction'),
            'sites as rehab_count' => fn ($q) => $q->where('intervention_type', 'rehabilitation'),
            'sites as completed_count' => fn ($q) => $q->where('status', 'completed'),
            'sites as delayed_count' => fn ($q) => $q->where('status', 'delayed'),
        ])->orderBy('name')->get();

        return Pdf::view('pdf.executive-portfolio-brief', [
            'stats' => $stats,
            'lgaRows' => $lgaRows,
            'generatedAt' => now()->format('d M Y, H:i'),
        ])
            ->format('a4')
            ->name('ROOSC-NGA1039-Executive-Brief-' . now()->format('Y-m-d') . '.pdf');
    }
}
