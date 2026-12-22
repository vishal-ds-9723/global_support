<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'category',
        'content_type',
        'description',
        'file_path',
        'file_name',
        'file_size',
        'file_type',
        'video_path',
        'video_name',
        'video_size',
        'is_public',
        'document_date',
    ];

    protected $casts = [
        'is_public' => 'boolean',
    ];
}
