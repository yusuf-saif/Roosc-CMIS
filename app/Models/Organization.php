<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Support\LogOptions;
use Spatie\Activitylog\Models\Concerns\LogsActivity;

class Organization extends Model
{
    use LogsActivity, SoftDeletes;

    protected $fillable = [
        'name',
        'type',
        'rc_number',
        'email',
        'phone',
        'address',
    ];

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['name', 'type', 'rc_number', 'email', 'phone'])
            ->logOnlyDirty();
    }

    public function contractorContracts(): HasMany
    {
        return $this->hasMany(Contract::class, 'contractor_id');
    }

    public function consultantContracts(): HasMany
    {
        return $this->hasMany(Contract::class, 'consultant_id');
    }
}
