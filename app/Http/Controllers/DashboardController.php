<?php

namespace App\Http\Controllers;

use App\Models\Contract;
use App\Models\InterimPaymentCertificate;
use App\Models\Lga;
use App\Models\NonConformanceReport;
use App\Models\Site;
use App\Models\SiteInspection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $totalSites = Site::count();
        $newBuildsCount = Site::where('intervention_type', 'new_construction')->count();
        $rehabCount = Site::where('intervention_type', 'rehabilitation')->count();

        $statusBreakdown = Site::select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        $totalContractSum = (float) Contract::sum('revised_contract_sum');
        $totalCertified = (float) InterimPaymentCertificate::whereIn('status', ['certified', 'paid'])->sum('certified_amount');
        $totalPaid = (float) InterimPaymentCertificate::where('status', 'paid')->sum('amount_paid');
        $openNcrs = NonConformanceReport::where('status', '!=', 'verified_closed')->count();
        $criticalNcrs = NonConformanceReport::where('status', '!=', 'verified_closed')->where('severity', 'critical')->count();

        $fundingBreakdown = Contract::select(
            'funding_source',
            DB::raw('count(*) as contracts_count'),
            DB::raw('sum(revised_contract_sum) as total_allocation')
        )
            ->groupBy('funding_source')
            ->orderByDesc('total_allocation')
            ->get()
            ->map(fn ($row) => [
                'source' => $row->funding_source,
                'contracts_count' => (int) $row->contracts_count,
                'total_allocation' => (float) $row->total_allocation,
            ]);

        $lgaSummary = Lga::withCount([
            'sites',
            'sites as new_builds_count' => fn ($q) => $q->where('intervention_type', 'new_construction'),
            'sites as rehab_count' => fn ($q) => $q->where('intervention_type', 'rehabilitation'),
            'sites as completed_count' => fn ($q) => $q->where('status', 'completed'),
            'sites as delayed_count' => fn ($q) => $q->where('status', 'delayed'),
        ])
            ->orderBy('name')
            ->get()
            ->map(fn ($lga) => [
                'id' => $lga->id,
                'name' => $lga->name,
                'code' => $lga->code,
                'senatorial_zone' => $lga->senatorial_zone,
                'sites_count' => $lga->sites_count,
                'new_builds_count' => $lga->new_builds_count,
                'rehab_count' => $lga->rehab_count,
                'completed_count' => $lga->completed_count,
                'delayed_count' => $lga->delayed_count,
                'completion_rate' => $lga->sites_count > 0
                    ? round(($lga->completed_count / $lga->sites_count) * 100, 1)
                    : 0,
            ]);

        $sites = Site::with(['lga:id,name,senatorial_zone', 'latestInspection', 'contract:id,site_id,contract_number,funding_source,revised_contract_sum'])
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->get()
            ->map(function (Site $site) {
                $progress = $site->latestInspection?->checklist_payload['physical_progress_pct']
                    ?? match ($site->status) {
                        'completed' => 100,
                        'in_progress' => 58,
                        'delayed' => 31,
                        default => 0,
                    };

                return [
                    'id' => $site->id,
                    'site_code' => $site->site_code,
                    'name' => $site->name,
                    'lga_id' => $site->lga_id,
                    'lga' => $site->lga?->name ?? 'Kaduna',
                    'senatorial_zone' => $site->lga?->senatorial_zone ?? 'Kaduna Central',
                    'intervention_type' => $site->intervention_type,
                    'status' => $site->status,
                    'latitude' => (float) $site->latitude,
                    'longitude' => (float) $site->longitude,
                    'progress_pct' => (int) $progress,
                    'contract_number' => $site->contract?->contract_number,
                    'funding_source' => $site->contract?->funding_source,
                    'contract_sum' => (float) ($site->contract?->revised_contract_sum ?? 0),
                ];
            });

        $recentInspections = SiteInspection::with(['site:id,site_code,name,lga_id', 'site.lga:id,name', 'inspector:id,name'])
            ->latest('inspected_at')
            ->take(6)
            ->get()
            ->map(fn (SiteInspection $ins) => [
                'id' => $ins->id,
                'site_code' => $ins->site?->site_code,
                'site_name' => $ins->site?->name,
                'lga' => $ins->site?->lga?->name,
                'inspector' => $ins->inspector?->name,
                'inspected_at' => $ins->inspected_at?->diffForHumans(),
                'compliance_status' => $ins->compliance_status,
                'progress_pct' => $ins->checklist_payload['physical_progress_pct'] ?? 0,
            ]);

        $sCurveSeries = [
            'months' => ['Mar 26', 'Apr 26', 'May 26', 'Jun 26', 'Jul 26', 'Aug 26', 'Sep 26', 'Oct 26', 'Nov 26', 'Dec 26'],
            'planned_physical' => [5, 12, 22, 34, 46, 58, 70, 82, 93, 100],
            'actual_physical' => [4, 10, 19, 29, 41, 52, 63, 71, 78, null],
            'financial_disbursed' => [15, 18, 24, 31, 39, 48, 56, 64, 69, null],
        ];

        return Inertia::render('dashboard', [
            'kpis' => [
                'total_sites' => $totalSites,
                'new_builds_count' => $newBuildsCount,
                'rehab_count' => $rehabCount,
                'completed_sites' => (int) ($statusBreakdown['completed'] ?? 0),
                'in_progress_sites' => (int) ($statusBreakdown['in_progress'] ?? 0),
                'delayed_sites' => (int) ($statusBreakdown['delayed'] ?? 0),
                'planned_sites' => (int) ($statusBreakdown['planned'] ?? 0),
                'total_contract_sum' => $totalContractSum,
                'total_certified' => $totalCertified,
                'total_paid' => $totalPaid,
                'open_ncrs' => $openNcrs,
                'critical_ncrs' => $criticalNcrs,
            ],
            'fundingBreakdown' => $fundingBreakdown,
            'lgaSummary' => $lgaSummary,
            'sites' => $sites,
            'recentInspections' => $recentInspections,
            'sCurveSeries' => $sCurveSeries,
        ]);
    }
}
