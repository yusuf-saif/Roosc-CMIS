<?php

namespace App\Services;

class IpcCalculatorService
{
    public function calculate(
        float $contractSum,
        float $cumulativeGrossWork,
        float $previousGrossWork,
        float $previousRetentionHeld = 0.0,
        float $previousAdvanceRecovered = 0.0,
        float $totalAdvancePaid = 0.0,
        float $retentionPct = 10.0,
        float $retentionCapPct = 5.0,
        float $whtPct = 5.0,
        float $vatPct = 7.5
    ): array {
        $currentGross = round(max(0, $cumulativeGrossWork - $previousGrossWork), 2);

        $retentionCap = round($contractSum * ($retentionCapPct / 100), 2);
        $rawRetention = round($currentGross * ($retentionPct / 100), 2);
        $remainingRetentionRoom = max(0, $retentionCap - $previousRetentionHeld);
        $retentionDeducted = round(min($rawRetention, $remainingRetentionRoom), 2);

        $remainingAdvance = max(0, $totalAdvancePaid - $previousAdvanceRecovered);
        $advanceRecovered = round(min($currentGross * 0.20, $remainingAdvance), 2);

        $netBeforeTax = round($currentGross - $retentionDeducted - $advanceRecovered, 2);
        $whtDeducted = round($netBeforeTax * ($whtPct / 100), 2);
        $vatAmount = round($netBeforeTax * ($vatPct / 100), 2);
        $netPayable = round($netBeforeTax - $whtDeducted + $vatAmount, 2);

        return [
            'current_gross_work' => $currentGross,
            'retention_deducted' => $retentionDeducted,
            'advance_recovered' => $advanceRecovered,
            'net_before_tax' => $netBeforeTax,
            'wht_deducted' => $whtDeducted,
            'vat_amount' => $vatAmount,
            'net_payable' => $netPayable,
        ];
    }
}
