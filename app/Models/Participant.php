<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Participant extends Model
{
    protected $fillable = [
        'participant_type',
        'full_name',
        'company_id',
        'designation',
        'address',
        'contact',
        'email',
    ];

    public function company()
    {
        return $this->belongsTo(Company::class);
    }
}
