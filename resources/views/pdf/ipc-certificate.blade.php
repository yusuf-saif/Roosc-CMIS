<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Interim Payment Certificate #{{ $ipc->ipc_number }}</title>
    <style>
        body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 11px; color: #0f172a; margin: 28px; }
        .header { border-bottom: 2px solid #0369a1; padding-bottom: 12px; margin-bottom: 18px; }
        .title { font-size: 16px; font-weight: bold; color: #0c4a6e; margin: 0; }
        .subtitle { font-size: 11px; color: #475569; margin: 4px 0 0; }
        .badge { display: inline-block; padding: 3px 8px; background: #e0f2fe; color: #0369a1; font-weight: bold; font-size: 10px; border-radius: 4px; text-transform: uppercase; }
        table { width: 100%; border-collapse: collapse; margin-top: 14px; }
        th, td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; }
        th { background-color: #f1f5f9; font-weight: bold; color: #1e293b; }
        .num { text-align: right; font-variant-numeric: tabular-nums; }
        .total-row { background-color: #e0f2fe; font-weight: bold; font-size: 12px; }
        .sig-grid { margin-top: 36px; width: 100%; border: none; }
        .sig-grid td { border: none; width: 33.3%; vertical-align: top; padding: 8px; }
        .sig-line { border-top: 1px solid #334155; margin-top: 34px; padding-top: 4px; font-size: 10px; }
    </style>
</head>
<body>
    <div class="header">
        <p class="title">KADUNA STATE MINISTRY OF EDUCATION — ROOSC PROJECT (NGA-1039)</p>
        <p class="subtitle">Reaching Out-of-School Children (ROOSC) Construction Management Information System</p>
        <p style="margin-top: 8px;">
            <strong>INTERIM PAYMENT CERTIFICATE NO. {{ str_pad((string) $ipc->ipc_number, 2, '0', STR_PAD_LEFT) }}</strong>
            &nbsp;&nbsp;<span class="badge">{{ str_replace('_', ' ', $ipc->status) }}</span>
        </p>
    </div>

    <table>
        <tr>
            <th style="width: 24%;">Contract Number</th>
            <td style="width: 26%;">{{ $contract->contract_number }}</td>
            <th style="width: 24%;">Valuation Date</th>
            <td style="width: 26%;">{{ $ipc->valuation_date?->format('d M Y') }}</td>
        </tr>
        <tr>
            <th>School Site</th>
            <td>{{ $site->name }} ({{ $site->site_code }})</td>
            <th>LGA / Donor Window</th>
            <td>{{ $site->lga?->name }} / {{ $contract->funding_source }}</td>
        </tr>
        <tr>
            <th>Contractor</th>
            <td>{{ $contract->contractor?->name }}</td>
            <th>Supervising Consultant</th>
            <td>{{ $contract->consultant?->name }}</td>
        </tr>
        <tr>
            <th>Original Contract Sum</th>
            <td>₦{{ number_format((float) $contract->original_contract_sum, 2) }}</td>
            <th>Revised Contract Sum</th>
            <td><strong>₦{{ number_format((float) $contract->revised_contract_sum, 2) }}</strong></td>
        </tr>
    </table>

    <table>
        <thead>
            <tr>
                <th style="width: 8%;">Item</th>
                <th style="width: 64%;">Financial Valuation &amp; Deduction Description</th>
                <th class="num" style="width: 28%;">Amount (NGN ₦)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>1.0</td>
                <td>Cumulative Gross Value of Executed Works to Date</td>
                <td class="num">{{ number_format((float) $ipc->cumulative_gross_amount, 2) }}</td>
            </tr>
            <tr>
                <td>2.0</td>
                <td>Less: Previous Cumulative Gross Certified</td>
                <td class="num">({{ number_format((float) $ipc->previous_gross_amount, 2) }})</td>
            </tr>
            <tr>
                <td><strong>3.0</strong></td>
                <td><strong>Gross Value of Work Executed in Current Period (1.0 - 2.0)</strong></td>
                <td class="num"><strong>{{ number_format((float) $ipc->current_gross_amount, 2) }}</strong></td>
            </tr>
            <tr>
                <td>4.0</td>
                <td>Less: Retention Deducted ({{ number_format((float) $contract->retention_percent, 2) }}%, capped at {{ number_format((float) $contract->retention_limit_percent, 2) }}%)</td>
                <td class="num">({{ number_format((float) $ipc->retention_deducted, 2) }})</td>
            </tr>
            <tr>
                <td>5.0</td>
                <td>Less: Advance Payment Recovery ({{ number_format((float) $contract->advance_payment_percent, 2) }}% pro-rata)</td>
                <td class="num">({{ number_format((float) $ipc->advance_recovered, 2) }})</td>
            </tr>
            <tr class="total-row">
                <td>6.0</td>
                <td>NET AMOUNT PAYABLE TO CONTRACTOR</td>
                <td class="num">₦{{ number_format((float) ($ipc->certified_amount ?? $ipc->net_payable_amount), 2) }}</td>
            </tr>
        </tbody>
    </table>

    <table class="sig-grid">
        <tr>
            <td>
                <div class="sig-line">
                    <strong>Submitted By (Contractor)</strong><br>
                    {{ $ipc->submitter?->name ?? 'Authorized Representative' }}
                </div>
            </td>
            <td>
                <div class="sig-line">
                    <strong>Verified &amp; Certified By</strong><br>
                    {{ $ipc->certifier?->name ?? 'Supervising Consultant / Project Engineer' }}
                </div>
            </td>
            <td>
                <div class="sig-line">
                    <strong>Approved for Disbursement</strong><br>
                    Project Coordinator, Kaduna ROOSC SPIU
                </div>
            </td>
        </tr>
    </table>
</body>
</html>
