<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('interim_payment_certificates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contract_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('ipc_number');
            $table->date('valuation_date');
            $table->decimal('cumulative_gross_amount', 18, 2);
            $table->decimal('previous_gross_amount', 18, 2);
            $table->decimal('current_gross_amount', 18, 2);
            $table->decimal('retention_deducted', 18, 2);
            $table->decimal('advance_recovered', 18, 2);
            $table->decimal('net_payable_amount', 18, 2);
            $table->decimal('certified_amount', 18, 2)->nullable();
            $table->decimal('amount_paid', 18, 2)->default(0);
            $table->date('paid_at')->nullable();
            $table->string('status', 30)->default('draft'); // draft, consultant_verified, qs_checked, certified, paid, rejected
            $table->foreignId('submitted_by')->constrained('users');
            $table->foreignId('certified_by')->nullable()->constrained('users');
            $table->timestamps();

            $table->unique(['contract_id', 'ipc_number']);
        });

        Schema::create('site_inspections', function (Blueprint $table) {
            $table->id();
            $table->uuid('client_uuid')->unique(); // Idempotency key for offline PWA sync
            $table->foreignId('site_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contract_id')->constrained()->cascadeOnDelete();
            $table->foreignId('inspector_id')->constrained('users');
            $table->timestamp('inspected_at');
            $table->decimal('gps_latitude', 10, 7);
            $table->decimal('gps_longitude', 10, 7);
            $table->decimal('gps_accuracy_meters', 8, 2)->nullable();
            $table->jsonb('checklist_payload');
            $table->text('overall_remarks')->nullable();
            $table->string('compliance_status', 30)->default('compliant'); // compliant, minor_issues, non_compliant
            $table->timestamps();
        });

        Schema::create('non_conformance_reports', function (Blueprint $table) {
            $table->id();
            $table->uuid('client_uuid')->unique();
            $table->string('ncr_number', 40)->unique();
            $table->foreignId('site_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contract_id')->constrained()->cascadeOnDelete();
            $table->foreignId('site_inspection_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('raised_by')->constrained('users');
            $table->enum('severity', ['minor', 'major', 'critical']);
            $table->text('defect_description');
            $table->text('required_corrective_action');
            $table->date('target_closure_date');
            $table->string('status', 30)->default('open'); // open, contractor_responded, verified_closed
            $table->timestamp('closed_at')->nullable();
            $table->foreignId('closed_by')->nullable()->constrained('users');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('non_conformance_reports');
        Schema::dropIfExists('site_inspections');
        Schema::dropIfExists('interim_payment_certificates');
    }
};
