<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

class Contract extends Model
{
    use LogsActivity, SoftDeletes;

    protected $fillable = [
        'contract_number',
        'package_code',
        'title',
        'site_id',
        'contractor_id',
        'consultant_id',
        'funding_source',
        'original_contract_sum',
        'revised_contract_sum',
        'advance_payment_percent',
        'advance_payment_paid',
        'retention_percent',
        'retention_limit_percent',
        'commencement_date',
        'original_completion_date',
        'revised_completion_date',
        'defects_liability_days',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'original_contract_sum' => 'decimal:2',
            'revised_contract_sum' => 'decimal:2',
            'advance_payment_percent' => 'decimal:2',
            'advance_payment_paid' => 'decimal:2',
            'retention_percent' => 'decimal:2',
            'retention_limit_percent' => 'decimal:2',
            'commencement_date' => 'date',
            'original_completion_date' => 'date',
            'revised_completion_date' => 'date',
            'defects_liability_days' => 'integer',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly([
                'contract_number',
                'funding_source',
                'original_contract_sum',
                'revised_contract_sum',
                'revised_completion_date',
                'status',
            ])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    public function site(): BelongsTo
    {
        return $this->belongsTo(Site::class);
    }

    public function contractor(): BelongsTo
    {
        return $this->belongsTo(Organization::class, 'contractor_id');
    }

    public function consultant(): BelongsTo
    {
        return $this->belongsTo(Organization::class, 'consultant_id');
    }

    public function boqBills(): HasMany
    {
        return $this->hasMany(BoqBill::class)->orderBy('sort_order');
    }

    public function boqItems(): HasMany
    {
        return $this->hasMany(BoqItem::class);
    }

    public function interimPaymentCertificates(): HasMany
    {
        return $this->hasMany(InterimPaymentCertificate::class)->orderBy('ipc_number');
    }

    public function inspections(): HasMany
    {
        return $this->hasMany(SiteInspection::class);
    }

    public function nonConformanceReports(): HasMany
    {
        return $this->hasMany(NonConformanceReport::class);
    }
}
