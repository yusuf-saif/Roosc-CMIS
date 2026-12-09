<?php

namespace App\Domain\Finance;

use App\Models\Contract;

class IpcCalculatorService
{
    /**
     * Compute Interim Payment Certificate (IPC) figures using strict bcmath precision.
     *
     * @return array<string, string>
     */
    public function calculate(
        Contract $contract,
        string $cumulativeGrossAmount,
        string $previousGrossAmount,
        string $previousRetentionDeducted,
        string $previousAdvanceRecovered
    ): array {
        $currentGross = bcsub($cumulativeGrossAmount, $previousGrossAmount, 2);

        if (bccomp($currentGross, '0.00', 2) < 0) {
            throw new \InvalidArgumentException('Cumulative gross amount cannot be less than previous certified gross.');
        }

        // 1. Retention calculation capped at retention_limit_percent of revised contract sum
        $retentionRate = bcdiv((string) $contract->retention_percent, '100', 6);
        $rawRetention = bcmul($currentGross, $retentionRate, 2);

        $maxRetentionCap = bcmul(
            (string) $contract->revised_contract_sum,
            bcdiv((string) $contract->retention_limit_percent, '100', 6),
            2
        );
        $remainingRetentionRoom = bcsub($maxRetentionCap, $previousRetentionDeducted, 2);
        $retentionDeducted = bccomp($remainingRetentionRoom, '0.00', 2) > 0
            ? (bccomp($rawRetention, $remainingRetentionRoom, 2) > 0 ? $remainingRetentionRoom : $rawRetention)
            : '0.00';

        // 2. Advance payment recovery (proportional to advance_payment_percent up to unrecovered balance)
        $unrecoveredAdvance = bcsub((string) $contract->advance_payment_paid, $previousAdvanceRecovered, 2);
        $advanceRate = bcdiv((string) $contract->advance_payment_percent, '100', 6);
        $rawAdvanceRecovery = bcmul($currentGross, $advanceRate, 2);

        $advanceRecovered = bccomp($unrecoveredAdvance, '0.00', 2) > 0
            ? (bccomp($rawAdvanceRecovery, $unrecoveredAdvance, 2) > 0 ? $unrecoveredAdvance : $rawAdvanceRecovery)
            : '0.00';

        // 3. Net payable amount
        $totalDeductions = bcadd($retentionDeducted, $advanceRecovered, 2);
        $netPayable = bcsub($currentGross, $totalDeductions, 2);

        return [
            'cumulative_gross_amount' => $cumulativeGrossAmount,
            'previous_gross_amount' => $previousGrossAmount,
            'current_gross_amount' => $currentGross,
            'retention_deducted' => $retentionDeducted,
            'advance_recovered' => $advanceRecovered,
            'net_payable_amount' => $netPayable,
        ];
    }
}
