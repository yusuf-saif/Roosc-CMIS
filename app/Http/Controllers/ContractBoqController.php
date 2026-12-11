<?php

namespace App\Http\Controllers;

use App\Imports\BoqImport;
use App\Models\BoqBill;
use App\Models\BoqItem;
use App\Models\Contract;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ContractBoqController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Contract::with([
            'site:id,site_code,name,lga_id,intervention_type',
            'site.lga:id,name',
            'contractor:id,name',
            'consultant:id,name',
        ])->withCount(['boqItems', 'interimPaymentCertificates']);

        if ($search = $request->string('search')->trim()->value()) {
            $query->where(function ($q) use ($search) {
                $q->where('contract_number', 'ilike', "%{$search}%")
                    ->orWhere('title', 'ilike', "%{$search}%")
                    ->orWhereHas('contractor', fn ($cq) => $cq->where('name', 'ilike', "%{$search}%"));
            });
        }

        if ($funding = $request->string('funding_source')->value()) {
            $query->where('funding_source', $funding);
        }

        $contracts = $query->orderBy('contract_number')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Contract $c) => [
                'id' => $c->id,
                'contract_number' => $c->contract_number,
                'package_code' => $c->package_code,
                'title' => $c->title,
                'site_id' => $c->site_id,
                'site_code' => $c->site?->site_code,
                'site_name' => $c->site?->name,
                'lga' => $c->site?->lga?->name,
                'contractor' => $c->contractor?->name,
                'consultant' => $c->consultant?->name,
                'funding_source' => $c->funding_source,
                'original_contract_sum' => (float) $c->original_contract_sum,
                'revised_contract_sum' => (float) $c->revised_contract_sum,
                'variation_delta' => round((float) $c->revised_contract_sum - (float) $c->original_contract_sum, 2),
                'boq_items_count' => $c->boq_items_count,
                'ipcs_count' => $c->interim_payment_certificates_count,
                'status' => $c->status,
            ]);

        return Inertia::render('contracts/index', [
            'contracts' => $contracts,
            'filters' => $request->only(['search', 'funding_source']),
            'fundingSources' => ['IsDB', 'GPE', 'Kuwait Fund', 'UNICEF', 'EAA', 'Save the Children'],
        ]);
    }

    public function show(Contract $contract): Response
    {
        $contract->load([
            'site.lga',
            'contractor',
            'consultant',
            'boqBills.items',
            'interimPaymentCertificates.submitter:id,name',
            'interimPaymentCertificates.certifier:id,name',
        ]);

        return Inertia::render('contracts/show', [
            'contract' => [
                'id' => $contract->id,
                'contract_number' => $contract->contract_number,
                'package_code' => $contract->package_code,
                'title' => $contract->title,
                'funding_source' => $contract->funding_source,
                'original_contract_sum' => (float) $contract->original_contract_sum,
                'revised_contract_sum' => (float) $contract->revised_contract_sum,
                'advance_payment_percent' => (float) $contract->advance_payment_percent,
                'advance_payment_paid' => (float) $contract->advance_payment_paid,
                'retention_percent' => (float) $contract->retention_percent,
                'retention_limit_percent' => (float) $contract->retention_limit_percent,
                'commencement_date' => $contract->commencement_date?->toDateString(),
                'original_completion_date' => $contract->original_completion_date?->toDateString(),
                'revised_completion_date' => $contract->revised_completion_date?->toDateString(),
                'status' => $contract->status,
                'site' => [
                    'id' => $contract->site?->id,
                    'site_code' => $contract->site?->site_code,
                    'name' => $contract->site?->name,
                    'lga' => $contract->site?->lga?->name,
                ],
                'contractor' => $contract->contractor?->name,
                'consultant' => $contract->consultant?->name,
                'bills' => $contract->boqBills->map(fn ($bill) => [
                    'id' => $bill->id,
                    'bill_number' => $bill->bill_number,
                    'title' => $bill->title,
                    'subtotal_baseline' => (float) $bill->items->sum('baseline_amount'),
                    'subtotal_revised' => (float) $bill->items->sum('revised_amount'),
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
                'ipcs' => $contract->interimPaymentCertificates->map(fn ($ipc) => [
                    'id' => $ipc->id,
                    'ipc_number' => $ipc->ipc_number,
                    'valuation_date' => $ipc->valuation_date?->toDateString(),
                    'cumulative_gross_amount' => (float) $ipc->cumulative_gross_amount,
                    'current_gross_amount' => (float) $ipc->current_gross_amount,
                    'retention_deducted' => (float) $ipc->retention_deducted,
                    'advance_recovered' => (float) $ipc->advance_recovered,
                    'net_payable_amount' => (float) $ipc->net_payable_amount,
                    'certified_amount' => (float) ($ipc->certified_amount ?? 0),
                    'status' => $ipc->status,
                    'submitter' => $ipc->submitter?->name,
                    'certifier' => $ipc->certifier?->name,
                ]),
            ],
        ]);
    }

    public function importBoq(Request $request, Contract $contract): RedirectResponse
    {
        $validated = $request->validate([
            'file' => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:10240'],
            'is_variation' => ['nullable', 'boolean'],
        ]);

        $import = new BoqImport($contract, (bool) ($validated['is_variation'] ?? false));
        Excel::import($import, $validated['file']);

        return back()->with('success', "Successfully imported {$import->importedCount} BOQ line items and updated revised contract sum.");
    }

    public function storeVariationItem(Request $request, Contract $contract): RedirectResponse
    {
        $validated = $request->validate([
            'bill_number' => ['required', 'string', 'max:20'],
            'bill_title' => ['required', 'string', 'max:255'],
            'item_code' => ['required', 'string', 'max:30'],
            'description' => ['required', 'string'],
            'unit' => ['required', 'string', 'max:20'],
            'revised_quantity' => ['required', 'numeric', 'min:0.001'],
            'unit_rate' => ['required', 'numeric', 'min:0'],
        ]);

        DB::transaction(function () use ($contract, $validated) {
            $bill = BoqBill::firstOrCreate(
                ['contract_id' => $contract->id, 'bill_number' => $validated['bill_number']],
                [
                    'title' => $validated['bill_title'],
                    'sort_order' => (int) $contract->boqBills()->max('sort_order') + 1,
                ]
            );

            $qty = round((float) $validated['revised_quantity'], 3);
            $rate = round((float) $validated['unit_rate'], 2);
            $amount = round($qty * $rate, 2);

            BoqItem::updateOrCreate(
                ['contract_id' => $contract->id, 'item_code' => $validated['item_code']],
                [
                    'boq_bill_id' => $bill->id,
                    'description' => $validated['description'],
                    'unit' => $validated['unit'],
                    'baseline_quantity' => 0,
                    'revised_quantity' => $qty,
                    'unit_rate' => $rate,
                    'baseline_amount' => 0,
                    'revised_amount' => $amount,
                    'is_variation_item' => true,
                ]
            );

            $contract->update([
                'revised_contract_sum' => (float) $contract->boqItems()->sum('revised_amount'),
            ]);
        });

        return back()->with('success', 'Variation Order (VO) line item recorded and contract sum recalculated.');
    }

    public function downloadTemplate(): StreamedResponse
    {
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="roosc-boq-import-template.csv"',
        ];

        $rows = [
            ['bill_number', 'bill_title', 'item_code', 'description', 'unit', 'quantity', 'unit_rate'],
            ['BILL-01', 'Substructure & Foundation Works', '1.01', 'Trench excavation for strip foundation not exceeding 1.5m deep', 'm3', '145.50', '4500.00'],
            ['BILL-01', 'Substructure & Foundation Works', '1.02', 'In-situ plain concrete (1:3:6) blinding 50mm thick', 'm3', '24.00', '68000.00'],
            ['BILL-02', 'Superstructure & Roofing', '2.01', '225mm hollow sandcrete blockwork in cement mortar (1:4)', 'm2', '410.00', '14500.00'],
            ['BILL-02', 'Superstructure & Roofing', '2.02', '0.55mm gauge oven-baked long-span aluminum roofing sheets', 'm2', '320.00', '18200.00'],
        ];

        return response()->stream(function () use ($rows) {
            $out = fopen('php://output', 'w');
            foreach ($rows as $row) {
                fputcsv($out, $row);
            }
            fclose($out);
        }, 200, $headers);
    }
}
