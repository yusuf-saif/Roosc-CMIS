<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Kaduna ROOSC Executive Portfolio Brief</title>
    <style>
        body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 10px; color: #0f172a; margin: 24px; }
        .banner { background: #0c4a6e; color: #ffffff; padding: 14px 18px; border-radius: 6px; margin-bottom: 16px; }
        .banner h1 { margin: 0; font-size: 15px; }
        .banner p { margin: 4px 0 0; font-size: 10px; color: #bae6fd; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; }
        th, td { border: 1px solid #cbd5e1; padding: 5px 8px; text-align: left; }
        th { background: #f1f5f9; font-weight: bold; }
        .num { text-align: right; }
        .section-title { font-size: 12px; font-weight: bold; color: #0369a1; margin-top: 16px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
    </style>
</head>
<body>
    <div class="banner">
        <h1>KADUNA STATE ROOSC PROJECT (NGA-1039) — EXECUTIVE &amp; DONOR PORTFOLIO BRIEF</h1>
        <p>Filter Scope: {{ $stats['donor_filter'] }} &bull; Generated: {{ $generatedAt }} WAT</p>
    </div>

    <div class="section-title">1. Portfolio Delivery &amp; Financial Disbursement Summary</div>
    <table>
        <tr>
            <th>Total School Sites</th>
            <td class="num"><strong>{{ $stats['total_sites'] }}</strong> ({{ $stats['new_builds'] }} New / {{ $stats['rehabilitations'] }} Rehab)</td>
            <th>Revised Portfolio Commitment</th>
            <td class="num"><strong>₦{{ number_format($stats['revised_contract_sum'], 2) }}</strong></td>
        </tr>
        <tr>
            <th>Completed / Handed Over</th>
            <td class="num">{{ $stats['completed'] }} Sites</td>
            <th>Cumulative Net Certified</th>
            <td class="num">₦{{ number_format($stats['certified_sum'], 2) }}</td>
        </tr>
        <tr>
            <th>Active In-Progress / Delayed</th>
            <td class="num">{{ $stats['in_progress'] }} Active / {{ $stats['delayed'] }} Delayed</td>
            <th>Total Disbursed / Paid</th>
            <td class="num"><strong>₦{{ number_format($stats['paid_sum'], 2) }}</strong></td>
        </tr>
        <tr>
            <th>Open E&amp;S / Quality NCRs</th>
            <td class="num">{{ $stats['open_ncrs'] }} Open Defects</td>
            <th>Project Reference</th>
            <td class="num">NGA-1039 (Kaduna SPIU)</td>
        </tr>
    </table>

    <div class="section-title">2. 23 Local Government Area (LGA) Execution Matrix</div>
    <table>
        <thead>
            <tr>
                <th>LGA</th>
                <th>Senatorial Zone</th>
                <th class="num">Total Sites</th>
                <th class="num">New Builds</th>
                <th class="num">Rehab</th>
                <th class="num">Completed</th>
                <th class="num">Delayed</th>
            </tr>
        </thead>
        <tbody>
            @foreach($lgaRows as $lga)
            <tr>
                <td>{{ $lga->name }}</td>
                <td>{{ $lga->senatorial_zone }}</td>
                <td class="num">{{ $lga->sites_count }}</td>
                <td class="num">{{ $lga->new_builds_count }}</td>
                <td class="num">{{ $lga->rehab_count }}</td>
                <td class="num">{{ $lga->completed_count }}</td>
                <td class="num">{{ $lga->delayed_count }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
