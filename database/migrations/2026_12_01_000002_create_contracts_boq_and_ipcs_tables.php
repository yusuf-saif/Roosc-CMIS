<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('contracts', function (Blueprint $table) {
            $table->id();
            $table->string('contract_number', 50)->unique();
            $table->string('lot_name');
            $table->foreignId('contractor_id')->constrained('users')->restrictOnDelete();
            $table->decimal('contract_sum', 18, 2);
            $table->decimal('revised_sum', 18, 2)->nullable();
            $table->decimal('advance_payment_pct', 5, 2)->default(15.00);
            $table->decimal('retention_pct', 5, 2)->default(10.00);
            $table->decimal('retention_cap_pct', 5, 2)->default(5.00);
            $table->date('commencement_date');
            $table->date('completion_date');
            $table->string('status', 30)->default('active');
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('contract_site', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contract_id')->constrained()->cascadeOnDelete();
            $table->foreignId('site_id')->constrained()->cascadeOnDelete();
            $table->decimal('allocated_amount', 18, 2)->default(0);
            $table->timestamps();

            $table->unique(['contract_id', 'site_id']);
        });

        Schema::create('boq_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contract_id')->constrained()->cascadeOnDelete();
            $table->foreignId('site_id')->constrained()->cascadeOnDelete();
            $table->string('item_code', 40);
            $table->string('section');
            $table->text('description');
            $table->string('unit', 20);
            $table->decimal('baseline_qty', 14, 3);
            $table->decimal('revised_qty', 14, 3);
            $table->decimal('unit_rate', 16, 2);
            $table->decimal('baseline_amount', 18, 2);
            $table->decimal('revised_amount', 18, 2);
            $table->timestamps();
        });

        Schema::create('ipcs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contract_id')->constrained()->restrictOnDelete();
            $table->unsignedInteger('ipc_number');
            $table->date('valuation_period_start');
            $table->date('valuation_period_end');
            $table->decimal('cumulative_gross_work', 18, 2);
            $table->decimal('previous_gross_work', 18, 2);
            $table->decimal('current_gross_work', 18, 2);
            $table->decimal('retention_deducted', 18, 2);
            $table->decimal('advance_recovered', 18, 2);
            $table->decimal('wht_deducted', 18, 2);
            $table->decimal('vat_amount', 18, 2);
            $table->decimal('net_payable', 18, 2);
            $table->string('status', 40)->default('draft');
            $table->foreignId('submitted_by')->constrained('users')->restrictOnDelete();
            $table->foreignId('certified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('certified_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['contract_id', 'ipc_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ipcs');
        Schema::dropIfExists('boq_items');
        Schema::dropIfExists('contract_site');
        Schema::dropIfExists('contracts');
    }
};
