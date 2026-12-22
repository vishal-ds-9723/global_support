<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrganizationField extends Model
{
    public const TYPES = ['text', 'email', 'tel', 'number', 'date', 'textarea', 'select', 'radio', 'checkbox'];

    public const OPTION_TYPES = ['select', 'radio', 'checkbox'];

    protected $fillable = [
        'organization_id',
        'label',
        'name',
        'type',
        'placeholder',
        'options',
        'is_required',
        'min_length',
        'max_length',
        'width',
        'show_if_field',
        'show_if_value',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'options' => 'array',
            'is_required' => 'boolean',
            'min_length' => 'integer',
            'max_length' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
