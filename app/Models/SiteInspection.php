<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

class SiteInspection extends Model implements HasMedia
{
    use InteractsWithMedia, LogsActivity;

    protected $fillable = [
        'client_uuid',
        'site_id',
        'contract_id',
        'inspector_id',
        'inspected_at',
        'gps_latitude',
        'gps_longitude',
        'gps_accuracy_meters',
        'checklist_payload',
        'overall_remarks',
        'compliance_status',
    ];

    protected function casts(): array
    {
        return [
            'inspected_at' => 'datetime',
            'gps_latitude' => 'float',
            'gps_longitude' => 'float',
            'gps_accuracy_meters' => 'float',
            'checklist_payload' => 'array',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['site_id', 'contract_id', 'inspected_at', 'compliance_status'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    public function site(): BelongsTo
    {
        return $this->belongsTo(Site::class);
    }

    public function contract(): BelongsTo
    {
        return $this->belongsTo(Contract::class);
    }

    public function inspector(): BelongsTo
    {
        return $this->belongsTo(User::class, 'inspector_id');
    }

    public function nonConformanceReports(): HasMany
    {
        return $this->hasMany(NonConformanceReport::class);
    }
}
