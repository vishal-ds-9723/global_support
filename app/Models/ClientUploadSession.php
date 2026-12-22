<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class ClientUploadSession extends Model
{
    protected $fillable = [
        'upload_id',
        'client_id',
        'uploaded_by',
        'month',
        'title',
        'category',
        'notes',
        'file_name',
        'file_size_bytes',
        'file_type',
        'chunk_size',
        'total_chunks',
        'status',
        'client_document_id',
        'expires_at',
    ];

    protected $casts = [
        'file_size_bytes' => 'integer',
        'chunk_size' => 'integer',
        'total_chunks' => 'integer',
        'expires_at' => 'datetime',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function document(): BelongsTo
    {
        return $this->belongsTo(ClientDocument::class, 'client_document_id');
    }

    public function chunkDirectory(): string
    {
        return "upload_chunks/{$this->upload_id}";
    }

    public function chunkPath(int $index): string
    {
        return $this->chunkDirectory()."/chunk_{$index}.part";
    }

    /**
     * @return int[]
     */
    public function uploadedChunkIndices(): array
    {
        $disk = Storage::disk('local');
        $dir = $this->chunkDirectory();
        if (! $disk->exists($dir)) {
            return [];
        }

        $indices = [];
        foreach ($disk->files($dir) as $path) {
            if (preg_match('/\/chunk_(\d+)\.part$/', $path, $matches)) {
                $idx = (int) $matches[1];
                if ($idx >= 0 && $idx < $this->total_chunks) {
                    $indices[] = $idx;
                }
            }
        }

        $indices = array_values(array_unique($indices));
        sort($indices);

        return $indices;
    }
}
