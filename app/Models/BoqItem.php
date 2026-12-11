<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

class BoqItem extends Model
{
    use LogsActivity;

    protected $fillable = [
        'boq_bill_id',
        'contract_id',
        'item_code',
        'description',
        'unit',
        'baseline_quantity',
        'revised_quantity',
        'unit_rate',
        'baseline_amount',
        'revised_amount',
        'is_variation_item',
    ];

    protected function casts(): array
    {
        return [
            'baseline_quantity' => 'decimal:3',
            'revised_quantity' => 'decimal:3',
            'unit_rate' => 'decimal:2',
            'baseline_amount' => 'decimal:2',
            'revised_amount' => 'decimal:2',
            'is_variation_item' => 'boolean',
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['item_code', 'baseline_quantity', 'revised_quantity', 'unit_rate', 'revised_amount', 'is_variation_item'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    public function bill(): BelongsTo
    {
        return $this->belongsTo(BoqBill::class, 'boq_bill_id');
    }

    public function contract(): BelongsTo
    {
        return $this->belongsTo(Contract::class);
    }
}
