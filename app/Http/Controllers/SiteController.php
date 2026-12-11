<?php

namespace App\Http\Controllers;

use App\Models\Lga;
use App\Models\Site;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SiteController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Site::with([
            'lga:id,name,senatorial_zone',
            'contract:id,site_id,contract_number,contractor_id,funding_source,revised_contract_sum,status',
            'contract.contractor:id,name',
            'latestInspection',
        ])->withCount([
            'nonConformanceReports as open_ncrs_count' => fn ($q) => $q->where('status', '!=', 'verified_closed'),
        ]);

        if ($search = $request->string('search')->trim()->value()) {
            $query->where(function ($q) use ($search) {
                $q->where('site_code', 'ilike', "%{$search}%")
                    ->orWhere('name', 'ilike', "%{$search}%")
                    ->orWhereHas('lga', fn ($lq) => $lq->where('name', 'ilike', "%{$search}%"));
            });
        }

        if ($lgaId = $request->integer('lga_id')) {
            $query->where('lga_id', $lgaId);
        }

        if ($type = $request->string('intervention_type')->value()) {
            $query->where('intervention_type', $type);
        }

        if ($status = $request->string('status')->value()) {
            $query->where('status', $status);
        }

        $sites = $query->orderBy('site_code')
            ->paginate(20)
            ->withQueryString()
            ->through(function (Site $site) {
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
                    'lga' => $site->lga?->name,
                    'senatorial_zone' => $site->lga?->senatorial_zone,
                    'intervention_type' => $site->intervention_type,
                    'status' => $site->status,
                    'progress_pct' => (int) $progress,
                    'open_ncrs_count' => $site->open_ncrs_count,
                    'contract' => $site->contract ? [
                        'id' => $site->contract->id,
                        'contract_number' => $site->contract->contract_number,
                        'contractor' => $site->contract->contractor?->name,
                        'funding_source' => $site->contract->funding_source,
                        'revised_contract_sum' => (float) $site->contract->revised_contract_sum,
                    ] : null,
                ];
            });

        return Inertia::render('sites/index', [
            'sites' => $sites,
            'lgas' => Lga::orderBy('name')->get(['id', 'name']),
            'filters' => $request->only(['search', 'lga_id', 'intervention_type', 'status']),
        ]);
    }

    public function show(Site $site): Response
    {
        $site->load([
            'lga',
            'ward',
            'contract.contractor',
            'contract.consultant',
            'contract.boqBills.items',
            'contract.interimPaymentCertificates.submitter:id,name',
            'inspections.inspector:id,name',
            'nonConformanceReports.raiser:id,name',
        ]);

        return Inertia::render('sites/show', [
            'site' => [
                'id' => $site->id,
                'site_code' => $site->site_code,
                'name' => $site->name,
                'lga' => $site->lga?->name,
                'senatorial_zone' => $site->lga?->senatorial_zone,
                'intervention_type' => $site->intervention_type,
                'latitude' => $site->latitude,
                'longitude' => $site->longitude,
                'status' => $site->status,
                'contract' => $site->contract ? [
                    'id' => $site->contract->id,
                    'contract_number' => $site->contract->contract_number,
                    'package_code' => $site->contract->package_code,
                    'title' => $site->contract->title,
                    'funding_source' => $site->contract->funding_source,
                    'contractor' => $site->contract->contractor?->name,
                    'consultant' => $site->contract->consultant?->name,
                    'original_contract_sum' => (float) $site->contract->original_contract_sum,
                    'revised_contract_sum' => (float) $site->contract->revised_contract_sum,
                    'commencement_date' => $site->contract->commencement_date?->toDateString(),
                    'revised_completion_date' => $site->contract->revised_completion_date?->toDateString(),
                    'status' => $site->contract->status,
                    'bills' => $site->contract->boqBills->map(fn ($bill) => [
                        'id' => $bill->id,
                        'bill_number' => $bill->bill_number,
                        'title' => $bill->title,
                        'items' => $bill->items->map(fn ($item) => [
                            'id' => $item->id,
                            'item_code' => $item->item_code,
                            'description' => $item->description,
                            'unit' => $item->unit,
                            'baseline_quantity' => (float) $item->baseline_quantity,
                            'revised_quantity' => (float) $item->revised_quantity,
                            'unit_rate' => (float) $item->unit_rate,
                            'baseline_amount' => (float) $item->baseline_amount,
                            'revised_amount' => (float) $item->revised_amount,
                            'is_variation_item' => $item->is_variation_item,
                        ]),
                    ]),
                    'ipcs' => $site->contract->interimPaymentCertificates->map(fn ($ipc) => [
                        'id' => $ipc->id,
                        'ipc_number' => $ipc->ipc_number,
                        'valuation_date' => $ipc->valuation_date?->toDateString(),
                        'current_gross_amount' => (float) $ipc->current_gross_amount,
                        'net_payable_amount' => (float) $ipc->net_payable_amount,
                        'certified_amount' => (float) ($ipc->certified_amount ?? 0),
                        'status' => $ipc->status,
                        'submitter' => $ipc->submitter?->name,
                    ]),
                ] : null,
                'inspections' => $site->inspections->sortByDesc('inspected_at')->values()->map(fn ($ins) => [
                    'id' => $ins->id,
                    'inspected_at' => $ins->inspected_at?->format('Y-m-d H:i'),
                    'inspector' => $ins->inspector?->name,
                    'compliance_status' => $ins->compliance_status,
                    'progress_pct' => $ins->checklist_payload['physical_progress_pct'] ?? 0,
                    'overall_remarks' => $ins->overall_remarks,
                ]),
                'ncrs' => $site->nonConformanceReports->map(fn ($ncr) => [
                    'id' => $ncr->id,
                    'ncr_number' => $ncr->ncr_number,
                    'severity' => $ncr->severity,
                    'defect_description' => $ncr->defect_description,
                    'required_corrective_action' => $ncr->required_corrective_action,
                    'target_closure_date' => $ncr->target_closure_date?->toDateString(),
                    'status' => $ncr->status,
                ]),
            ],
        ]);
    }
}
