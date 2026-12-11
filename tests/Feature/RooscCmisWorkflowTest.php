<?php

use App\Models\Contract;
use App\Models\InterimPaymentCertificate;
use App\Models\Lga;
use App\Models\Organization;
use App\Models\Site;
use App\Models\User;
use App\Services\IpcCalculatorService;
use Database\Seeders\KadunaLgaSeeder;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(KadunaLgaSeeder::class);
    $this->seed(RoleAndPermissionSeeder::class);
});

it('enforces retention cap and advance recovery math in IpcCalculatorService', function () {
    $lga = Lga::first();
    $site = Site::create([
        'site_code' => 'KD-TEST-001',
        'name' => 'Test Primary School',
        'lga_id' => $lga->id,
        'intervention_type' => 'new_construction',
        'latitude' => 10.52,
        'longitude' => 7.43,
        'status' => 'in_progress',
    ]);

    $contractor = Organization::create(['name' => 'Test Builders Ltd', 'type' => 'contractor']);
    $contract = Contract::create([
        'contract_number' => 'KD/ROOSC/TEST/001',
        'title' => 'Test 6-Classroom Block',
        'site_id' => $site->id,
        'contractor_id' => $contractor->id,
        'funding_source' => 'IsDB',
        'original_contract_sum' => 100000000.00,
        'revised_contract_sum' => 100000000.00,
        'advance_payment_percent' => 15.00,
        'advance_payment_paid' => 15000000.00,
        'retention_percent' => 5.00,
        'retention_limit_percent' => 5.00,
        'commencement_date' => '2026-03-01',
        'original_completion_date' => '2026-11-30',
        'revised_completion_date' => '2026-11-30',
        'status' => 'active',
    ]);

    $calculator = app(IpcCalculatorService::class);
    $ipc1 = $calculator->calculate($contract, 40000000.00);

    expect($ipc1['previous_gross_amount'])->toBe(0.0)
        ->and($ipc1['current_gross_amount'])->toBe(40000000.0)
        ->and($ipc1['retention_deducted'])->toBe(2000000.0)
        ->and($ipc1['advance_recovered'])->toBe(6000000.0)
        ->and($ipc1['net_payable_amount'])->toBe(32000000.0);
});

it('handles offline field inspection sync idempotently and raises NCRs', function () {
    $user = User::factory()->create();
    $user->assignRole('project_engineer');

    $lga = Lga::first();
    $site = Site::create([
        'site_code' => 'KD-TEST-002',
        'name' => 'Zaria Model School',
        'lga_id' => $lga->id,
        'intervention_type' => 'rehabilitation',
        'latitude' => 11.08,
        'longitude' => 7.72,
        'status' => 'planned',
    ]);

    $contractor = Organization::create(['name' => 'Zaria Works Ltd', 'type' => 'contractor']);
    Contract::create([
        'contract_number' => 'KD/ROOSC/TEST/002',
        'title' => 'Rehab Works',
        'site_id' => $site->id,
        'contractor_id' => $contractor->id,
        'funding_source' => 'GPE',
        'original_contract_sum' => 35000000.00,
        'revised_contract_sum' => 35000000.00,
        'commencement_date' => '2026-03-01',
        'original_completion_date' => '2026-11-30',
        'revised_completion_date' => '2026-11-30',
        'status' => 'active',
    ]);

    $uuid = (string) Str::uuid();
    $payload = [
        'client_uuid' => $uuid,
        'site_id' => $site->id,
        'inspected_at' => now()->toISOString(),
        'gps_latitude' => 11.0801,
        'gps_longitude' => 7.7201,
        'physical_progress_pct' => 45,
        'ppe_compliance' => true,
        'grievance_redress_signboard' => true,
        'waste_management_ok' => false,
        'concrete_cube_test_passed' => true,
        'compliance_status' => 'non_compliant',
        'overall_remarks' => 'Open borrow pit not barricaded.',
        'raise_ncr' => true,
        'ncr_severity' => 'major',
        'ncr_defect_description' => 'Unbarricaded excavation pit near classrooms.',
        'ncr_corrective_action' => 'Install safety fencing immediately.',
    ];

    $this->actingAs($user)
        ->postJson('/inspections/sync', $payload)
        ->assertCreated()
        ->assertJson(['status' => 'synced']);

    // Retry with exact same client_uuid must return already_synced without duplicating records
    $this->actingAs($user)
        ->postJson('/inspections/sync', $payload)
        ->assertOk()
        ->assertJson(['status' => 'already_synced']);

    $this->assertDatabaseCount('site_inspections', 1);
    $this->assertDatabaseCount('non_conformance_reports', 1);
});
