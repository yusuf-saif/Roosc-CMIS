<?php

namespace App\Http\Controllers;

use App\Models\Contract;
use App\Models\InterimPaymentCertificate;
use App\Services\IpcCalculatorService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\LaravelPdf\Facades\Pdf;

class IpcController extends Controller
{
    public function index(Request $request): Response
    {
        $query = InterimPaymentCertificate::with([
            'contract:id,contract_number,site_id,contractor_id,funding_source,revised_contract_sum',
            'contract.site:id,site_code,name,lga_id',
            'contract.site.lga:id,name',
            'contract.contractor:id,name',
            'submitter:id,name',
            'certifier:id,name',
        ]);

        if ($status = $request->string('status')->value()) {
            $query->where('status', $status);
        }

        if ($search = $request->string('search')->trim()->value()) {
            $query->whereHas('contract', function ($q) use ($search) {
                $q->where('contract_number', 'ilike', "%{$search}%")
                    ->orWhereHas('site', fn ($sq) => $sq->where('name', 'ilike', "%{$search}%")->orWhere('site_code', 'ilike', "%{$search}%"))
                    ->orWhereHas('contractor', fn ($cq) => $cq->where('name', 'ilike', "%{$search}%"));
            });
        }

        $ipcs = $query->latest('valuation_date')
            ->latest('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (InterimPaymentCertificate $ipc) => [
                'id' => $ipc->id,
                'ipc_number' => $ipc->ipc_number,
                'valuation_date' => $ipc->valuation_date?->toDateString(),
                'contract_id' => $ipc->contract_id,
                'contract_number' => $ipc->contract?->contract_number,
                'site_code' => $ipc->contract?->site?->site_code,
                'site_name' => $ipc->contract?->site?->name,
                'lga' => $ipc->contract?->site?->lga?->name,
                'contractor' => $ipc->contract?->contractor?->name,
                'funding_source' => $ipc->contract?->funding_source,
                'cumulative_gross_amount' => (float) $ipc->cumulative_gross_amount,
                'current_gross_amount' => (float) $ipc->current_gross_amount,
                'retention_deducted' => (float) $ipc->retention_deducted,
                'advance_recovered' => (float) $ipc->advance_recovered,
                'net_payable_amount' => (float) $ipc->net_payable_amount,
                'certified_amount' => (float) ($ipc->certified_amount ?? 0),
                'amount_paid' => (float) $ipc->amount_paid,
                'status' => $ipc->status,
                'submitter' => $ipc->submitter?->name,
                'certifier' => $ipc->certifier?->name,
            ]);

        $contracts = Contract::with(['site:id,site_code,name', 'contractor:id,name'])
            ->where('status', 'active')
            ->orderBy('contract_number')
            ->get()
            ->map(fn (Contract $c) => [
                'id' => $c->id,
                'contract_number' => $c->contract_number,
                'site_code' => $c->site?->site_code,
                'site_name' => $c->site?->name,
                'contractor' => $c->contractor?->name,
                'revised_contract_sum' => (float) $c->revised_contract_sum,
                'retention_percent' => (float) $c->retention_percent,
                'retention_limit_percent' => (float) $c->retention_limit_percent,
                'advance_payment_percent' => (float) $c->advance_payment_percent,
                'advance_payment_paid' => (float) $c->advance_payment_paid,
                'previous_cumulative_gross' => (float) ($c->interimPaymentCertificates()->whereNotIn('status', ['rejected'])->max('cumulative_gross_amount') ?? 0),
            ]);

        $summary = [
            'total_claimed' => (float) InterimPaymentCertificate::whereNotIn('status', ['rejected'])->sum('current_gross_amount'),
            'pending_certification' => (float) InterimPaymentCertificate::whereIn('status', ['draft', 'consultant_verified', 'qs_checked'])->sum('net_payable_amount'),
            'total_certified' => (float) InterimPaymentCertificate::whereIn('status', ['certified', 'paid'])->sum('certified_amount'),
            'total_paid' => (float) InterimPaymentCertificate::where('status', 'paid')->sum('amount_paid'),
        ];

        return Inertia::render('ipcs/index', [
            'ipcs' => $ipcs,
            'contracts' => $contracts,
            'summary' => $summary,
            'filters' => $request->only(['status', 'search']),
        ]);
    }

    public function store(Request $request, IpcCalculatorService $calculator): RedirectResponse
    {
        $validated = $request->validate([
            'contract_id' => ['required', 'exists:contracts,id'],
            'valuation_date' => ['required', 'date'],
            'cumulative_gross_amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        $contract = Contract::findOrFail($validated['contract_id']);

        if ((float) $validated['cumulative_gross_amount'] > (float) $contract->revised_contract_sum) {
            return back()->withErrors([
                'cumulative_gross_amount' => 'Cumulative gross valuation cannot exceed revised contract sum (₦' . number_format((float) $contract->revised_contract_sum, 2) . ').',
            ]);
        }

        $calc = $calculator->calculate($contract, (float) $validated['cumulative_gross_amount']);

        if ($calc['current_gross_amount'] <= 0) {
            return back()->withErrors([
                'cumulative_gross_amount' => 'Cumulative gross valuation must be greater than previous cumulative valuation (₦' . number_format($calc['previous_gross_amount'], 2) . ').',
            ]);
        }

        DB::transaction(function () use ($request, $contract, $validated, $calc) {
            $nextNumber = ((int) $contract->interimPaymentCertificates()->max('ipc_number')) + 1;

            InterimPaymentCertificate::create([
                'contract_id' => $contract->id,
                'ipc_number' => $nextNumber,
                'valuation_date' => $validated['valuation_date'],
                'cumulative_gross_amount' => $calc['cumulative_gross_amount'],
                'previous_gross_amount' => $calc['previous_gross_amount'],
                'current_gross_amount' => $calc['current_gross_amount'],
                'retention_deducted' => $calc['retention_deducted'],
                'advance_recovered' => $calc['advance_recovered'],
                'net_payable_amount' => $calc['net_payable_amount'],
                'status' => 'draft',
                'submitted_by' => $request->user()->id,
            ]);
        });

        return back()->with('success', 'Interim Payment Certificate drafted and queued for Supervising Consultant verification.');
    }

    public function transition(Request $request, InterimPaymentCertificate $ipc): RedirectResponse
    {
        $validated = $request->validate([
            'action' => ['required', 'in:verify_consultant,check_qs,certify,mark_paid,reject'],
            'certified_amount' => ['nullable', 'numeric', 'min:0'],
            'amount_paid' => ['nullable', 'numeric', 'min:0'],
        ]);

        $user = $request->user();

        match ($validated['action']) {
            'verify_consultant' => $ipc->update([
                'status' => 'consultant_verified',
            ]),
            'check_qs' => $ipc->update([
                'status' => 'qs_checked',
            ]),
            'certify' => $ipc->update([
                'status' => 'certified',
                'certified_amount' => $validated['certified_amount'] ?? $ipc->net_payable_amount,
                'certified_by' => $user->id,
            ]),
            'mark_paid' => $ipc->update([
                'status' => 'paid',
                'certified_amount' => $ipc->certified_amount ?? $ipc->net_payable_amount,
                'amount_paid' => $validated['amount_paid'] ?? ($ipc->certified_amount ?? $ipc->net_payable_amount),
                'paid_at' => now()->toDateString(),
            ]),
            'reject' => $ipc->update([
                'status' => 'rejected',
            ]),
        };

        return back()->with('success', "IPC #{$ipc->ipc_number} updated to status: {$ipc->status}.");
    }

    public function downloadPdf(InterimPaymentCertificate $ipc)
    {
        $ipc->load([
            'contract.site.lga',
            'contract.contractor',
            'contract.consultant',
            'submitter',
            'certifier',
        ]);

        return Pdf::view('pdf.ipc-certificate', [
            'ipc' => $ipc,
            'contract' => $ipc->contract,
            'site' => $ipc->contract->site,
        ])
            ->format('a4')
            ->name(sprintf('ROOSC-IPC-%s-No%02d.pdf', str_replace('/', '-', $ipc->contract->contract_number), $ipc->ipc_number));
    }
}
