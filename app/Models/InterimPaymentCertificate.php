<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

class InterimPaymentCertificate extends Model implements HasMedia
{
    use InteractsWithMedia, LogsActivity;

    protected $fillable = [
        'contract_id',
        'ipc_number',
        'valuation_date',
        'cumulative_gross_amount',
        'previous_gross_amount',
        'current_gross_amount',
        'retention_deducted',
        'advance_recovered',
        'net_payable_amount',
        'certified_amount',
        'amount_paid',
        'paid_at',
        'status',
        'submitted_by',
        'certified_by',
    ];

    protected function casts(): array
    {
        return [
            'ipc_number' => 'integer',
            'valuation_date' => 'date',
            'cumulative_gross_amount' => 'decimal:2',
            'previous_gross_amount' => 'decimal:2',
            'current_gross_amount' => 'decimal:2',
            'retention_deducted' => 'decimal:2',
            'advance_recovered' => 'decimal:2',
            'net_payable_amount' => 'decimal:2',
            'certified_amount' => 'decimal:2',
            'amount_paid' => 'decimal:2',
            'paid_at' => 'date',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly([
                'ipc_number',
                'cumulative_gross_amount',
                'net_payable_amount',
                'certified_amount',
                'amount_paid',
                'status',
                'certified_by',
            ])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    public function contract(): BelongsTo
    {
        return $this->belongsTo(Contract::class);
    }

    public function submitter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    public function certifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'certified_by');
    }
}
