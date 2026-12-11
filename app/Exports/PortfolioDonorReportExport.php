<?php

namespace App\Exports;

use App\Models\Site;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class PortfolioDonorReportExport implements FromCollection, WithHeadings, WithMapping, ShouldAutoSize, WithStyles
{
    public function __construct(
        protected ?string $fundingSource = null,
        protected ?int $lgaId = null
    ) {}

    public function collection(): \Illuminate\Support\Enumerable
    {
        $query = Site::with([
            'lga:id,name,senatorial_zone',
            'contract.contractor:id,name',
            'contract.consultant:id,name',
            'contract.interimPaymentCertificates',
            'latestInspection',
        ])->withCount([
            'nonConformanceReports as open_ncrs_count' => fn ($q) => $q->where('status', '!=', 'verified_closed'),
        ]);

        if ($this->fundingSource) {
            $query->whereHas('contract', fn ($q) => $q->where('funding_source', $this->fundingSource));
        }

        if ($this->lgaId) {
            $query->where('lga_id', $this->lgaId);
        }

        return $query->orderBy('site_code')->get();
    }

    public function headings(): array
    {
        return [
            'Site Code',
            'School Name',
            'LGA',
            'Senatorial Zone',
            'Intervention Scope',
            'Execution Status',
            'Physical Progress (%)',
            'Contract Number',
            'Donor Window',
            'Contractor',
            'Supervising Consultant',
            'Original Contract Sum (NGN)',
            'Revised Contract Sum (NGN)',
            'Total Certified (NGN)',
            'Total Disbursed / Paid (NGN)',
            'Open NCRs',
        ];
    }

    public function map($site): array
    {
        $contract = $site->contract;
        $progress = $site->latestInspection?->checklist_payload['physical_progress_pct']
            ?? match ($site->status) {
                'completed' => 100,
                'in_progress' => 58,
                'delayed' => 31,
                default => 0,
            };

        $certified = $contract
            ? (float) $contract->interimPaymentCertificates->whereIn('status', ['certified', 'paid'])->sum('certified_amount')
            : 0.0;

        $paid = $contract
            ? (float) $contract->interimPaymentCertificates->where('status', 'paid')->sum('amount_paid')
            : 0.0;

        return [
            $site->site_code,
            $site->name,
            $site->lga?->name ?? 'N/A',
            $site->lga?->senatorial_zone ?? 'N/A',
            ucwords(str_replace('_', ' ', $site->intervention_type)),
            ucwords(str_replace('_', ' ', $site->status)),
            (int) $progress,
            $contract?->contract_number ?? 'Unassigned',
            $contract?->funding_source ?? 'N/A',
            $contract?->contractor?->name ?? 'Unassigned',
            $contract?->consultant?->name ?? 'Unassigned',
            (float) ($contract?->original_contract_sum ?? 0),
            (float) ($contract?->revised_contract_sum ?? 0),
            $certified,
            $paid,
            (int) $site->open_ncrs_count,
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => ['font' => ['bold' => true]],
        ];
    }
}
