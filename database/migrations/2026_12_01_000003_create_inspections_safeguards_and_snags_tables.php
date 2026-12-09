<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('inspections', function (Blueprint $table) {
            $table->id();
            $table->uuid('client_uuid')->unique();
            $table->foreignId('site_id')->constrained()->cascadeOnDelete();
            $table->foreignId('inspector_id')->constrained('users')->restrictOnDelete();
            $table->decimal('physical_progress_pct', 5, 2);
            $table->decimal('captured_latitude', 10, 7)->nullable();
            $table->decimal('captured_longitude', 10, 7)->nullable();
            $table->boolean('geofence_verified')->default(false);
            $table->json('safeguards_checklist')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamp('captured_at');
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();
        });

        Schema::create('snag_items', function (Blueprint $table) {
            $table->id();
            $table->uuid('client_uuid')->unique();
            $table->foreignId('site_id')->constrained()->cascadeOnDelete();
            $table->foreignId('inspection_id')->nullable()->constrained()->nullOnDelete();
            $table->string('severity', 20)->default('minor');
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('status', 30)->default('open');
            $table->date('due_date')->nullable();
            $table->foreignId('reported_by')->constrained('users')->restrictOnDelete();
            $table->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('snag_items');
        Schema::dropIfExists('inspections');
    }
};
