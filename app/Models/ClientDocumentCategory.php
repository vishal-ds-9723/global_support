<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Schema;

class ClientDocumentCategory extends Model
{
    protected $fillable = [
        'name',
        'is_active',
        'created_by',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return string[]
     */
    public static function activeNames(): array
    {
        if (! Schema::hasTable('client_document_categories')) {
            return ClientDocument::CATEGORIES;
        }

        $names = static::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->pluck('name')
            ->all();

        return ! empty($names) ? $names : ClientDocument::CATEGORIES;
    }
}
