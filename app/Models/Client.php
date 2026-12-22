<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Client extends Model
{
    protected $fillable = [
        'user_id',
        'name',
        'folder_slug',
        'contact_person',
        'email',
        'phone',
        'address',
        'notes',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(ClientDocument::class);
    }

    /**
     * Build a filesystem-safe folder name based on the client name.
     */
    public static function buildFolderSlug(string $name, ?int $ignoreClientId = null): string
    {
        $clean = trim(preg_replace('/\s+/', ' ', preg_replace('/[^A-Za-z0-9 _-]/', '', $name)));
        $base = $clean !== '' ? $clean : 'Client';
        $base = Str::limit($base, 60, '');

        $candidate = $base;
        $suffix = 2;

        while (
            static::where('folder_slug', $candidate)
                ->when($ignoreClientId, fn ($q) => $q->where('id', '!=', $ignoreClientId))
                ->exists()
        ) {
            $candidate = "{$base}_{$suffix}";
            $suffix++;
        }

        return $candidate;
    }
}
