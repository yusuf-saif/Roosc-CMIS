<?php

namespace Tests\Feature;

use App\Models\Contract;
use App\Models\InterimPaymentCertificate;
use App\Models\Lga;
use App\Models\NonConformanceReport;
use App\Models\Organization;
use App\Models\Site;
use App\Models\SiteInspection;
use App\Models\User;
use App\Services\IpcCalculatorService;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RooscCmisWorkflowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_ipc_calculator_enforces_retention_cap_and_advance_recovery(): void
    {
        $lga = Lga::create(['name' => 'Zaria', 'code' => 'ZAR', 'zone' => 'Zone 1']);
        $site = Site::create([
            'site_code' => 'KD-ZAR-999',
            'name' => 'GSS Zaria Test',
            'lga_id' => $lga->id,
            'intervention_type' => 'new_construction',
            'latitude' => 11.1111,
            'longitude' => 7.7222,
            'status' => 'in_progress',
        ]);

        $contractor = Organization::create(['name' => 'Test Builders Ltd', 'type' => 'contractor']);

        $contract = Contract::create([
            'contract_number' => 'KD/ROOSC/TEST/001',
            'package_code' => 'LOT-TEST',
            'title' => '6-Classroom Block Construction',
            'site_id' => $site->id,
            'contractor_id' => $contractor->id,
            'funding_source' => 'IsDB',
            'original_contract_sum' => 10000000.00,
            'revised_contract_sum' => 10000000.00,
            'advance_payment_percent' => 15.00,
            'advance_payment_paid' => 1500000.00,
            'retention_percent' => 5.00,
            'retention_limit_percent' => 5.00,
            'commencement_date' => now()->subMonth()->toDateString(),
            'original_completion_date' => now()->addMonths(11)->toDateString(),
            'revised_completion_date' => now()->addMonths(11)->toDateString(),
            'status' => 'active',
        ]);

        $calculator = app(IpcCalculatorService::class);
        $calc = $calculator->calculate($contract, 2000000.00);

        $this->assertEquals(2000000.00, $calc['current_gross_amount']);
        $this->assertEquals(100000.00, $calc['retention_deducted']);
        $this->assertEquals(300000.00, $calc['advance_recovered']);
        $this->assertEquals(1600000.00, $calc['net_payable_amount']);
    }

    public function test_offline_inspection_sync_enforces_geofence_and_creates_ncr(): void
    {
        $lga = Lga::create(['name' => 'Chikun', 'code' => 'CHK', 'zone' => 'Zone 2']);
        $site = Site::create([
            'site_code' => 'KD-CHK-888',
            'name' => 'LEA Sabon Tasha',
            'lga_id' => $lga->id,
            'intervention_type' => 'rehabilitation',
            'latitude' => 10.4500,
            'longitude' => 7.4800,
            'status' => 'planned',
        ]);

        $contractor = Organization::create(['name' => 'Chikun Civil Works', 'type' => 'contractor']);
        Contract::create([
            'contract_number' => 'KD/ROOSC/TEST/888',
            'package_code' => 'LOT-CHK',
            'title' => 'LEA Sabon Tasha Rehabilitation',
            'site_id' => $site->id,
            'contractor_id' => $contractor->id,
            'funding_source' => 'IsDB',
            'original_contract_sum' => 8000000.00,
            'revised_contract_sum' => 8000000.00,
            'advance_payment_percent' => 10.00,
            'advance_payment_paid' => 800000.00,
            'retention_percent' => 5.00,
            'retention_limit_percent' => 5.00,
            'commencement_date' => now()->subMonth()->toDateString(),
            'original_completion_date' => now()->addMonths(10)->toDateString(),
            'revised_completion_date' => now()->addMonths(10)->toDateString(),
            'status' => 'active',
        ]);

        $engineer = User::factory()->create();
        $engineer->assignRole('project_engineer');

        $response = $this->actingAs($engineer)->postJson('/inspections/sync', [
            'client_uuid' => '11111111-1111-4111-8111-111111111111',
            'site_id' => $site->id,
            'inspected_at' => now()->toIso8601String(),
            'gps_latitude' => 10.4505,
            'gps_longitude' => 7.4805,
            'gps_accuracy_meters' => 12.5,
            'physical_progress_pct' => 35,
            'ppe_compliance' => true,
            'grievance_redress_signboard' => false,
            'waste_management_ok' => true,
            'concrete_cube_test_passed' => true,
            'compliance_status' => 'minor_issues',
            'overall_remarks' => 'Missing perimeter excavation caution tape.',
            'raise_ncr' => true,
            'ncr_severity' => 'major',
            'ncr_defect_description' => 'Missing perimeter excavation caution tape and GRM signboard.',
        ]);

        $response->assertCreated()->assertJson(['status' => 'synced']);

        $inspection = SiteInspection::where('client_uuid', '11111111-1111-4111-8111-111111111111')->firstOrFail();
        $this->assertTrue((bool) ($inspection->checklist_payload['geofence_verified'] ?? false));

        $this->assertDatabaseHas(NonConformanceReport::class, [
            'site_id' => $site->id,
            'severity' => 'major',
            'status' => 'open',
        ]);
        $this->assertEquals('in_progress', $site->fresh()->status);
    }

    public function test_ipc_approval_chain_and_donor_export_routes(): void
    {
        $lga = Lga::create(['name' => 'Igabi', 'code' => 'IGB', 'zone' => 'Zone 2']);
        $site = Site::create([
            'site_code' => 'KD-IGB-777',
            'name' => 'UBE Rigasa',
            'lga_id' => $lga->id,
            'intervention_type' => 'new_construction',
            'latitude' => 10.5500,
            'longitude' => 7.3900,
            'status' => 'in_progress',
        ]);

        $contractor = Organization::create(['name' => 'Rigasa Works Ltd', 'type' => 'contractor']);

        $contract = Contract::create([
            'contract_number' => 'KD/ROOSC/TEST/002',
            'package_code' => 'LOT-IGB',
            'title' => 'School Rehabilitation',
            'site_id' => $site->id,
            'contractor_id' => $contractor->id,
            'funding_source' => 'GPE',
            'original_contract_sum' => 5000000.00,
            'revised_contract_sum' => 5000000.00,
            'advance_payment_percent' => 10.00,
            'advance_payment_paid' => 500000.00,
            'retention_percent' => 5.00,
            'retention_limit_percent' => 5.00,
            'commencement_date' => now()->subMonth()->toDateString(),
            'original_completion_date' => now()->addMonths(8)->toDateString(),
            'revised_completion_date' => now()->addMonths(8)->toDateString(),
            'status' => 'active',
        ]);

        $user = User::factory()->create();
        $user->assignRole('project_coordinator');

        $this->actingAs($user)->post('/ipcs', [
            'contract_id' => $contract->id,
            'valuation_date' => now()->toDateString(),
            'cumulative_gross_amount' => 1000000.00,
        ])->assertRedirect();

        $ipc = InterimPaymentCertificate::firstOrFail();

        $this->actingAs($user)->post("/ipcs/{$ipc->id}/transition", ['action' => 'verify_consultant'])->assertRedirect();
        $this->actingAs($user)->post("/ipcs/{$ipc->id}/transition", ['action' => 'check_qs'])->assertRedirect();
        $this->actingAs($user)->post("/ipcs/{$ipc->id}/transition", ['action' => 'certify'])->assertRedirect();

        $this->assertEquals('certified', $ipc->fresh()->status);

        $this->actingAs($user)->get('/reports/export-excel')->assertOk();
        \Spatie\LaravelPdf\Facades\Pdf::fake();
        $this->actingAs($user)->get('/reports/export-pdf')->assertOk();
    }
}
