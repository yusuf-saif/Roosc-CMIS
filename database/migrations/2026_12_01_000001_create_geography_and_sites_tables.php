<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('CREATE EXTENSION IF NOT EXISTS postgis');
        }

        Schema::create('lgas', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('code', 20)->unique();
            $table->string('senatorial_zone')->nullable();
            $table->timestamps();
        });

        Schema::create('wards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lga_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('code', 30)->nullable();
            $table->timestamps();

            $table->unique(['lga_id', 'name']);
        });

        Schema::create('sites', function (Blueprint $table) {
            $table->id();
            $table->string('site_code', 40)->unique();
            $table->string('name');
            $table->foreignId('lga_id')->constrained()->restrictOnDelete();
            $table->foreignId('ward_id')->nullable()->constrained()->nullOnDelete();
            $table->enum('intervention_type', ['new_construction', 'rehabilitation']);
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('status', 30)->default('planned');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['latitude', 'longitude']);
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE sites ADD COLUMN location geography(Point, 4326)');
            DB::statement('CREATE INDEX sites_location_gix ON sites USING GIST (location)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('sites');
        Schema::dropIfExists('wards');
        Schema::dropIfExists('lgas');
    }
};
