<?php

namespace App\Http\Controllers;

use App\Exports\BoqTemplateExport;
use App\Imports\BoqImport;
use App\Models\BoqBill;
use App\Models\BoqItem;
use App\Models\Contract;
use App\Models\Organization;
use App\Models\Site;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;

class ContractBoqController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Contract::with([
            'site:id,site_code,name,lga_id,intervention_type',
            'site.lga:id,name',
            'contractor:id,name',
            'consultant:id,name',
        ])->withCount('bills');

        if ($funding = $request->string('funding_source')->value()) {
            $query->where('funding_source', $funding);
        }

        if ($search = $request->string('search')->value()) {
            $query->where(function ($q) use ($search) {
                $q->where('contract_number', 'ilike', "%{$search}%")
                    ->orWhere('title', 'ilike', "%{$search}%")
                    ->orWhereHas('site', fn ($sq) => $sq->where('name', 'ilike', "%{$search}%"));
            });
        }

        $contracts = $query->orderByDesc('created_at')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Contract $c) => [
                'id' => $c->id,
                'contract_number' => $c->contract_number,
                'package_code' => $c->package_code,
                'title' => $c->title,
                'site_code' => $c->site?->site_code,
                'site_name' => $c->site?->name,
                'lga' => $c->site?->lga?->name,
                'contractor' => $c->contractor?->name ?? 'Unassigned',
                'consultant' => $c->consultant?->name ?? 'Unassigned',
                'funding_source' => $c->funding_source,
                'original_contract_sum' => (float) $c->original_contract_sum,
                'revised_contract_sum' => (float) $c->revised_contract_sum,
                'status' => $c->status,
                'bills_count' => $c->bills_count,
            ]);

        $availableSites = Site::with('lga:id,name')
            ->doesntHave('contract')
            ->orderBy('site_code')
            ->get()
            ->map(fn (Site $s) => [
                'id' => $s->id,
                'site_code' => $s->site_code,
                'name' => $s->name,
                'lga' => $s->lga?->name,
                'intervention_type' => $s->intervention_type,
            ]);

        return Inertia::render('contracts/index', [
            'contracts' => $contracts,
            'availableSites' => $availableSites,
            'contractors' => Organization::where('type', 'contractor')->orderBy('name')->get(['id', 'name']),
            'consultants' => Organization::where('type', 'consultant')->orderBy('name')->get(['id', 'name']),
            'fundingSources' => ['IsDB', 'GPE', 'Kuwait Fund', 'UNICEF', 'EAA', 'Save the Children'],
            'filters' => $request->only(['search', 'funding_source']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'contract_number' => ['required', 'string', 'max:100', 'unique:contracts,contract_number'],
            'package_code' => ['nullable', 'string', 'max:100'],
            'title' => ['required', 'string', 'max:255'],
            'site_id' => ['required', 'exists:sites,id', 'unique:contracts,site_id'],
            'contractor_id' => ['required', 'exists:organizations,id'],
            'consultant_id' => ['nullable', 'exists:organizations,id'],
            'funding_source' => ['required', 'in:IsDB,GPE,Kuwait Fund,UNICEF,EAA,Save the Children'],
            'original_contract_sum' => ['required', 'numeric', 'min:1'],
            'advance_payment_percent' => ['required', 'numeric', 'min:0', 'max:50'],
            'retention_percent' => ['required', 'numeric', 'min:0', 'max:20'],
            'commencement_date' => ['required', 'date'],
            'original_completion_date' => ['required', 'date', 'after_or_equal:commencement_date'],
        ]);

        $contract = DB::transaction(function () use ($validated) {
            $contract = Contract::create([
                'contract_number' => $validated['contract_number'],
                'package_code' => $validated['package_code'] ?? 'LOT-' . now()->format('Ymd'),
                'title' => $validated['title'],
                'site_id' => $validated['site_id'],
                'contractor_id' => $validated['contractor_id'],
                'consultant_id' => $validated['consultant_id'] ?? null,
                'funding_source' => $validated['funding_source'],
                'original_contract_sum' => $validated['original_contract_sum'],
                'revised_contract_sum' => $validated['original_contract_sum'],
                'advance_payment_percent' => $validated['advance_payment_percent'],
                'advance_payment_paid' => round($validated['original_contract_sum'] * ($validated['advance_payment_percent'] / 100), 2),
                'retention_percent' => $validated['retention_percent'],
                'retention_limit_percent' => $validated['retention_percent'],
                'commencement_date' => $validated['commencement_date'],
                'original_completion_date' => $validated['original_completion_date'],
                'revised_completion_date' => $validated['original_completion_date'],
                'status' => 'active',
            ]);

            Site::where('id', $validated['site_id'])->update(['status' => 'in_progress']);

            return $contract;
        });

        return redirect()
            ->route('contracts.show', $contract)
            ->with('success', "Works Contract {$contract->contract_number} awarded and assigned.");
    }

    public function show(Contract $contract): Response
    {
        $contract->load([
            'site:id,site_code,name,lga_id,intervention_type',
            'site.lga:id,name',
            'contractor:id,name,registration_number,contact_email',
            'consultant:id,name,contact_email',
            'bills.items',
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
                'retention_percent' => (float) $contract->retention_percent,
                'commencement_date' => $contract->commencement_date?->toDateString(),
                'revised_completion_date' => $contract->revised_completion_date?->toDateString(),
                'status' => $contract->status,
                'site' => [
                    'id' => $contract->site->id,
                    'site_code' => $contract->site->site_code,
                    'name' => $contract->site->name,
                    'lga' => $contract->site->lga?->name,
                ],
                'contractor' => $contract->contractor?->name ?? 'Unassigned',
                'consultant' => $contract->consultant?->name ?? 'Unassigned',
                'bills' => $contract->bills->map(fn (BoqBill $bill) => [
                    'id' => $bill->id,
                    'bill_number' => $bill->bill_number,
                    'title' => $bill->title,
                    'subtotal_baseline' => (float) $bill->subtotal_baseline,
                    'subtotal_revised' => (float) $bill->subtotal_revised,
                    'items' => $bill->items->map(fn (BoqItem $item) => [
                        'id' => $item->id,
                        'item_code' => $item->item_code,
                        'description' => $item->description,
                        'unit' => $item->unit,
                        'baseline_quantity' => (float) $item->baseline_quantity,
                        'revised_quantity' => (float) $item->revised_quantity,
                        'unit_rate' => (float) $item->unit_rate,
                        'baseline_amount' => (float) $item->baseline_amount,
                        'revised_amount' => (float) $item->revised_amount,
                        'is_variation_item' => (bool) $item->is_variation_item,
                    ]),
                ]),
            ],
        ]);
    }

    public function downloadTemplate()
    {
        return Excel::download(new BoqTemplateExport(), 'ROOSC-BOQ-Import-Template.xlsx');
    }

    public function importBoq(Request $request, Contract $contract): RedirectResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:10240'],
            'is_variation' => ['nullable', 'boolean'],
        ]);

        $isVariation = $request->boolean('is_variation');

        Excel::import(new BoqImport($contract, $isVariation), $request->file('file'));

        return back()->with('success', $isVariation
            ? 'Variation Order (VO) BOQ lines imported and contract sum updated.'
            : 'Baseline Bill of Quantities (BOQ) imported successfully.');
    }

    public function storeVariationItem(Request $request, Contract $contract): RedirectResponse
    {
        $validated = $request->validate([
            'bill_number' => ['required', 'string', 'max:50'],
            'bill_title' => ['required', 'string', 'max:255'],
            'item_code' => ['required', 'string', 'max:50'],
            'description' => ['required', 'string', 'max:500'],
            'unit' => ['required', 'string', 'max:30'],
            'revised_quantity' => ['required', 'numeric', 'min:0.001'],
            'unit_rate' => ['required', 'numeric', 'min:0.01'],
        ]);

        DB::transaction(function () use ($contract, $validated) {
            $bill = BoqBill::firstOrCreate(
                ['contract_id' => $contract->id, 'bill_number' => $validated['bill_number']],
                ['title' => $validated['bill_title'], 'sort_order' => 99]
            );

            $amount = round((float) $validated['revised_quantity'] * (float) $validated['unit_rate'], 2);

            BoqItem::create([
                'boq_bill_id' => $bill->id,
                'item_code' => $validated['item_code'],
                'description' => $validated['description'],
                'unit' => $validated['unit'],
                'baseline_quantity' => 0,
                'revised_quantity' => $validated['revised_quantity'],
                'unit_rate' => $validated['unit_rate'],
                'baseline_amount' => 0,
                'revised_amount' => $amount,
                'is_variation_item' => true,
            ]);

            $bill->update([
                'subtotal_revised' => $bill->items()->sum('revised_amount'),
            ]);

            $contract->update([
                'revised_contract_sum' => $contract->bills()->sum('subtotal_revised'),
            ]);
        });

        return back()->with('success', 'Variation Order item recorded and revised contract sum updated.');
    }
}
