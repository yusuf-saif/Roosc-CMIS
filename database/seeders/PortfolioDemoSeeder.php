<?php

namespace Database\Seeders;

use App\Models\BoqBill;
use App\Models\BoqItem;
use App\Models\Contract;
use App\Models\InterimPaymentCertificate;
use App\Models\Lga;
use App\Models\NonConformanceReport;
use App\Models\Organization;
use App\Models\Site;
use App\Models\SiteInspection;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class PortfolioDemoSeeder extends Seeder
{
    public function run(): void
    {
        $password = Hash::make('Roosc@2026!');

        $roleAccounts = [
            ['name' => 'Dr. Amina Bello', 'email' => 'coordinator@roosc.kd.gov.ng', 'role' => 'project_coordinator'],
            ['name' => 'Engr. Musa Danjuma', 'email' => 'lead.infra@roosc.kd.gov.ng', 'role' => 'component_lead'],
            ['name' => 'Engr. Ibrahim Suleiman', 'email' => 'engineer@roosc.kd.gov.ng', 'role' => 'project_engineer'],
            ['name' => 'Hauwa Abdullahi', 'email' => 'me@roosc.kd.gov.ng', 'role' => 'me_officer'],
            ['name' => 'Chinedu Okafor', 'email' => 'safeguards@roosc.kd.gov.ng', 'role' => 'safeguards_officer'],
            ['name' => 'Fatima Garba', 'email' => 'procurement@roosc.kd.gov.ng', 'role' => 'procurement_officer'],
            ['name' => 'Sani Mohammed', 'email' => 'finance@roosc.kd.gov.ng', 'role' => 'finance_officer'],
            ['name' => 'Engr. Tunde Bakare', 'email' => 'consultant@roosc.kd.gov.ng', 'role' => 'supervising_consultant'],
            ['name' => 'Alhaji Bala Usman', 'email' => 'contractor@roosc.kd.gov.ng', 'role' => 'contractor'],
            ['name' => 'Hon. Commissioner Education', 'email' => 'executive@roosc.kd.gov.ng', 'role' => 'state_executive'],
            ['name' => 'IsDB & GPE Task Team', 'email' => 'donor@roosc.kd.gov.ng', 'role' => 'donor_observer'],
            ['name' => 'System Administrator', 'email' => 'admin@roosc.kd.gov.ng', 'role' => 'system_admin'],
        ];

        $users = [];
        foreach ($roleAccounts as $acc) {
            $user = User::updateOrCreate(
                ['email' => $acc['email']],
                [
                    'name' => $acc['name'],
                    'password' => $password,
                    'email_verified_at' => now(),
                ]
            );
            $user->syncRoles([$acc['role']]);
            $users[$acc['role']] = $user;
        }

        $contractors = [
            Organization::updateOrCreate(['name' => 'Zaria Civil & Building Works Ltd'], [
                'type' => 'contractor',
                'rc_number' => 'RC-482910',
                'email' => 'projects@zariacivil.ng',
                'phone' => '+234 803 111 2201',
                'address' => 'Plot 14 Sokoto Road, Zaria, Kaduna State',
            ]),
            Organization::updateOrCreate(['name' => 'Kafanchan Infrastructure Consortium'], [
                'type' => 'contractor',
                'rc_number' => 'RC-619304',
                'email' => 'info@kafanchaninfra.ng',
                'phone' => '+234 805 222 3302',
                'address' => '22 Jagindi Street, Kafanchan, Kaduna State',
            ]),
            Organization::updateOrCreate(['name' => 'Barnawa Engineering & Allied Services'], [
                'type' => 'contractor',
                'rc_number' => 'RC-773128',
                'email' => 'tenders@barnawaeng.ng',
                'phone' => '+234 809 333 4403',
                'address' => '8 Aliyu Makama Road, Barnawa, Kaduna',
            ]),
            Organization::updateOrCreate(['name' => 'Giwa Integrated Builders Nig. Ltd'], [
                'type' => 'contractor',
                'rc_number' => 'RC-509841',
                'email' => 'ops@giwabuilders.ng',
                'phone' => '+234 706 444 5504',
                'address' => 'KM 18 Kaduna-Zaria Expressway, Igabi',
            ]),
        ];

        $consultants = [
            Organization::updateOrCreate(['name' => 'Arewa Design & Project Consultants'], [
                'type' => 'supervising_consultant',
                'rc_number' => 'RC-301992',
                'email' => 'kaduna@arewaconsult.ng',
                'phone' => '+234 802 555 6601',
                'address' => '12 Independence Way, Kaduna North',
            ]),
            Organization::updateOrCreate(['name' => 'Savannah Geo-Structural Associates'], [
                'type' => 'supervising_consultant',
                'rc_number' => 'RC-412008',
                'email' => 'desk@savannahgeo.ng',
                'phone' => '+234 807 666 7702',
                'address' => '5 Ahmadu Bello Way, Kaduna',
            ]),
        ];

        $lgaCoordinates = [
            'Birnin Gwari' => [10.6637, 6.5400],
            'Chikun' => [10.4500, 7.3800],
            'Giwa' => [11.3167, 7.4500],
            'Igabi' => [10.8060, 7.7144],
            'Ikara' => [11.1751, 8.2254],
            'Jaba' => [9.4500, 8.0167],
            'Jema'a' => [9.5833, 8.3833],
            'Kachia' => [9.8734, 7.9541],
            'Kaduna North' => [10.5564, 7.4488],
            'Kaduna South' => [10.4864, 7.4188],
            'Kagarko' => [9.4833, 7.7000],
            'Kajuru' => [10.3228, 7.6846],
            'Kaura' => [9.6667, 8.4667],
            'Kauru' => [10.5760, 8.1520],
            'Kubau' => [10.8960, 8.4310],
            'Kudan' => [11.3200, 7.7300],
            'Lere' => [10.3858, 8.5729],
            'Makarfi' => [11.3770, 7.8800],
            'Sabon Gari' => [11.1180, 7.7320],
            'Sanga' => [9.2500, 8.4500],
            'Soba' => [10.9810, 8.0570],
            'Zangon Kataf' => [9.7833, 8.2833],
            'Zaria' => [11.0855, 7.7199],
        ];

        $lgas = Lga::all()->values();
        if ($lgas->isEmpty()) {
            return;
        }

        $fundingSources = ['IsDB', 'GPE', 'Kuwait Fund', 'UNICEF', 'EAA', 'Save the Children'];
        $statuses = ['in_progress', 'in_progress', 'in_progress', 'completed', 'delayed', 'planned'];
        $isPgsql = DB::getDriverName() === 'pgsql';

        // Exact ToR split: 102 new_construction + 170 rehabilitation = 272 school sites
        for ($i = 1; $i <= 272; $i++) {
            $lga = $lgas[($i - 1) % $lgas->count()];
            $intervention = $i <= 102 ? 'new_construction' : 'rehabilitation';
            $status = $statuses[$i % count($statuses)];
            [$baseLat, $baseLng] = $lgaCoordinates[$lga->name] ?? [10.5264, 7.4388];

            $latOffset = (($i * 37) % 100 - 50) * 0.0022;
            $lngOffset = (($i * 53) % 100 - 50) * 0.0022;
            $lat = round($baseLat + $latOffset, 6);
            $lng = round($baseLng + $lngOffset, 6);

            $siteCode = sprintf('KD-ROOSC-%03d', $i);
            $schoolType = $i % 3 === 0 ? 'Junior Secondary School' : 'LEA Primary School';

            $site = Site::updateOrCreate(
                ['site_code' => $siteCode],
                [
                    'name' => "{$lga->name} Community {$schoolType} #{$i}",
                    'lga_id' => $lga->id,
                    'intervention_type' => $intervention,
                    'latitude' => $lat,
                    'longitude' => $lng,
                    'status' => $status,
                ]
            );

            if ($isPgsql) {
                DB::statement(
                    'UPDATE sites SET location = ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography WHERE id = ?',
                    [$lng, $lat, $site->id]
                );
            }

            $contractor = $contractors[$i % count($contractors)];
            $consultant = $consultants[$i % count($consultants)];
            $funding = $fundingSources[$i % count($fundingSources)];
            $sum = $intervention === 'new_construction' ? 84500000.00 : 38250000.00;
            $advancePaid = round($sum * 0.15, 2);

            $contract = Contract::updateOrCreate(
                ['contract_number' => sprintf('KD/ROOSC/WKS/2026/%03d', $i)],
                [
                    'package_code' => sprintf('PKG-%02d', (($i - 1) % 23) + 1),
                    'title' => ($intervention === 'new_construction' ? 'Construction of 6-Classroom Block & WASH Facilities at ' : 'Comprehensive Rehabilitation of Classrooms & Fence at ') . $site->name,
                    'site_id' => $site->id,
                    'contractor_id' => $contractor->id,
                    'consultant_id' => $consultant->id,
                    'funding_source' => $funding,
                    'original_contract_sum' => $sum,
                    'revised_contract_sum' => $sum,
                    'advance_payment_percent' => 15.00,
                    'advance_payment_paid' => $advancePaid,
                    'retention_percent' => 5.00,
                    'retention_limit_percent' => 5.00,
                    'commencement_date' => '2026-03-01',
                    'original_completion_date' => '2026-11-30',
                    'revised_completion_date' => '2026-12-15',
                    'defects_liability_days' => 180,
                    'status' => $status === 'completed' ? 'completed' : 'active',
                ]
            );

            // Seed detailed BOQ Bills & Items + IPCs + Field Inspections for the first 30 sites
            if ($i <= 30) {
                $bill1 = BoqBill::updateOrCreate(
                    ['contract_id' => $contract->id, 'bill_number' => 'BILL-01'],
                    ['title' => 'Substructure & Foundation Works', 'sort_order' => 1]
                );
                $bill2 = BoqBill::updateOrCreate(
                    ['contract_id' => $contract->id, 'bill_number' => 'BILL-02'],
                    ['title' => 'Superstructure, Roofing & Finishes', 'sort_order' => 2]
                );

                $subAmount = round($sum * 0.35, 2);
                $supAmount = round($sum * 0.65, 2);

                BoqItem::updateOrCreate(
                    ['contract_id' => $contract->id, 'item_code' => '1.01'],
                    [
                        'boq_bill_id' => $bill1->id,
                        'description' => 'Excavation, blinding & reinforced concrete strip foundation',
                        'unit' => 'lot',
                        'baseline_quantity' => 1,
                        'revised_quantity' => 1,
                        'unit_rate' => $subAmount,
                        'baseline_amount' => $subAmount,
                        'revised_amount' => $subAmount,
                        'is_variation_item' => false,
                    ]
                );

                BoqItem::updateOrCreate(
                    ['contract_id' => $contract->id, 'item_code' => '2.01'],
                    [
                        'boq_bill_id' => $bill2->id,
                        'description' => 'Sandcrete blockwork, long-span aluminum roofing, doors, windows & painting',
                        'unit' => 'lot',
                        'baseline_quantity' => 1,
                        'revised_quantity' => 1,
                        'unit_rate' => $supAmount,
                        'baseline_amount' => $supAmount,
                        'revised_amount' => $supAmount,
                        'is_variation_item' => false,
                    ]
                );

                $progressRatio = $status === 'completed' ? 1.0 : ($status === 'delayed' ? 0.32 : 0.64);
                $cumGross = round($sum * $progressRatio, 2);
                $retention = round($cumGross * 0.05, 2);
                $advRec = round($cumGross * 0.15, 2);
                $netPayable = round($cumGross - $retention - $advRec, 2);

                InterimPaymentCertificate::updateOrCreate(
                    ['contract_id' => $contract->id, 'ipc_number' => 1],
                    [
                        'valuation_date' => '2026-08-15',
                        'cumulative_gross_amount' => $cumGross,
                        'previous_gross_amount' => 0,
                        'current_gross_amount' => $cumGross,
                        'retention_deducted' => $retention,
                        'advance_recovered' => $advRec,
                        'net_payable_amount' => $netPayable,
                        'certified_amount' => $netPayable,
                        'amount_paid' => $status === 'completed' ? $netPayable : round($netPayable * 0.7, 2),
                        'paid_at' => '2026-09-02',
                        'status' => $status === 'completed' ? 'paid' : 'certified',
                        'submitted_by' => $users['contractor']->id,
                        'certified_by' => $users['supervising_consultant']->id,
                    ]
                );

                $inspection = SiteInspection::updateOrCreate(
                    ['client_uuid' => (string) Str::uuid()],
                    [
                        'site_id' => $site->id,
                        'contract_id' => $contract->id,
                        'inspector_id' => $users['project_engineer']->id,
                        'inspected_at' => now()->subDays($i % 14),
                        'gps_latitude' => $lat,
                        'gps_longitude' => $lng,
                        'gps_accuracy_meters' => 6.4,
                        'checklist_payload' => [
                            'physical_progress_pct' => (int) ($progressRatio * 100),
                            'ppe_compliance' => true,
                            'grievance_redress_signboard' => true,
                            'waste_management_ok' => $status !== 'delayed',
                            'concrete_cube_test_passed' => true,
                        ],
                        'overall_remarks' => $status === 'delayed'
                            ? 'Material delivery lag on roof trusses; contractor issued acceleration notice.'
                            : 'Workmanship conforms to ROOSC technical specifications and E&S safeguards.',
                        'compliance_status' => $status === 'delayed' ? 'minor_issues' : 'compliant',
                    ]
                );

                if ($status === 'delayed') {
                    NonConformanceReport::updateOrCreate(
                        ['ncr_number' => sprintf('NCR-2026-%03d', $i)],
                        [
                            'client_uuid' => (string) Str::uuid(),
                            'site_id' => $site->id,
                            'contract_id' => $contract->id,
                            'site_inspection_id' => $inspection->id,
                            'raised_by' => $users['project_engineer']->id,
                            'severity' => 'major',
                            'defect_description' => 'Inadequate curing of lintel concrete and missing perimeter safety hoarding.',
                            'required_corrective_action' => 'Erect full perimeter hoarding and submit Schmidt hammer rebound test report within 7 days.',
                            'target_closure_date' => now()->addDays(7)->toDateString(),
                            'status' => 'open',
                        ]
                    );
                }
            }
        }
    }
}
