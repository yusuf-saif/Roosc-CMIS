<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('organizations', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->enum('type', ['contractor', 'supervising_consultant']);
            $table->string('rc_number')->nullable();
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->text('address')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('contracts', function (Blueprint $table) {
            $table->id();
            $table->string('contract_number', 60)->unique();
            $table->string('package_code', 40)->nullable();
            $table->string('title');
            $table->foreignId('site_id')->constrained()->restrictOnDelete();
            $table->foreignId('contractor_id')->constrained('organizations')->restrictOnDelete();
            $table->foreignId('consultant_id')->nullable()->constrained('organizations')->nullOnDelete();
            $table->string('funding_source', 60); // IsDB, GPE, Kuwait Fund, UNICEF, EAA, Save the Children
            $table->decimal('original_contract_sum', 18, 2);
            $table->decimal('revised_contract_sum', 18, 2);
            $table->decimal('advance_payment_percent', 5, 2)->default(0);
            $table->decimal('advance_payment_paid', 18, 2)->default(0);
            $table->decimal('retention_percent', 5, 2)->default(5.00);
            $table->decimal('retention_limit_percent', 5, 2)->default(5.00);
            $table->date('commencement_date');
            $table->date('original_completion_date');
            $table->date('revised_completion_date');
            $table->unsignedInteger('defects_liability_days')->default(180);
            $table->string('status', 30)->default('active');
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('boq_bills', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contract_id')->constrained()->cascadeOnDelete();
            $table->string('bill_number', 20);
            $table->string('title');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('boq_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('boq_bill_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contract_id')->constrained()->cascadeOnDelete();
            $table->string('item_code', 30);
            $table->text('description');
            $table->string('unit', 20);
            $table->decimal('baseline_quantity', 14, 3);
            $table->decimal('revised_quantity', 14, 3);
            $table->decimal('unit_rate', 18, 2);
            $table->decimal('baseline_amount', 18, 2);
            $table->decimal('revised_amount', 18, 2);
            $table->boolean('is_variation_item')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('boq_items');
        Schema::dropIfExists('boq_bills');
        Schema::dropIfExists('contracts');
        Schema::dropIfExists('organizations');
    }
};
