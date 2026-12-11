<?php

namespace App\Services;

use App\Models\Contract;

class IpcCalculatorService
{
    /**
     * Calculate Interim Payment Certificate figures with cumulative retention cap
     * and pro-rata advance payment recovery.
     *
     * @return array{
     *     previous_gross_amount: float,
     *     current_gross_amount: float,
     *     cumulative_gross_amount: float,
     *     retention_deducted: float,
     *     advance_recovered: float,
     *     net_payable_amount: float
     * }
     */
    public function calculate(Contract $contract, float $cumulativeGrossAmount): array
    {
        $previousCertifiedGross = (float) $contract->interimPaymentCertificates()
            ->whereNotIn('status', ['rejected'])
            ->max('cumulative_gross_amount');

        $cumulativeGross = round(max($cumulativeGrossAmount, $previousCertifiedGross), 2);
        $currentGross = round($cumulativeGross - $previousCertifiedGross, 2);

        $revisedSum = (float) $contract->revised_contract_sum;
        $retentionPct = ((float) $contract->retention_percent) / 100;
        $retentionLimitPct = ((float) $contract->retention_limit_percent) / 100;

        $maxRetentionAllowed = round($revisedSum * $retentionLimitPct, 2);
        $alreadyRetained = (float) $contract->interimPaymentCertificates()
            ->whereNotIn('status', ['rejected'])
            ->sum('retention_deducted');

        $rawRetention = round($currentGross * $retentionPct, 2);
        $remainingRetentionRoom = max(0.0, round($maxRetentionAllowed - $alreadyRetained, 2));
        $retentionDeducted = min($rawRetention, $remainingRetentionRoom);

        $advancePaid = (float) $contract->advance_payment_paid;
        $advancePct = ((float) $contract->advance_payment_percent) / 100;
        $alreadyRecovered = (float) $contract->interimPaymentCertificates()
            ->whereNotIn('status', ['rejected'])
            ->sum('advance_recovered');

        $remainingAdvance = max(0.0, round($advancePaid - $alreadyRecovered, 2));
        $rawAdvanceRecovery = round($currentGross * $advancePct, 2);
        $advanceRecovered = min($rawAdvanceRecovery, $remainingAdvance);

        $netPayable = round(max(0.0, $currentGross - $retentionDeducted - $advanceRecovered), 2);

        return [
            'previous_gross_amount' => $previousCertifiedGross,
            'current_gross_amount' => $currentGross,
            'cumulative_gross_amount' => $cumulativeGross,
            'retention_deducted' => $retentionDeducted,
            'advance_recovered' => $advanceRecovered,
            'net_payable_amount' => $netPayable,
        ];
    }
}
