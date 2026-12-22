<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClientDocument extends Model
{
    public const PLANNING_START_MONTH = '2026-11';

    public const CATEGORIES = [
        'PF / ESIC',
        'Payroll & Attendance',
        'Tax & GST',
        'Factory & Licence',
        'Returns & Registers',
        'Other',
    ];

    protected $fillable = [
        'client_id',
        'uploaded_by',
        'upload_id',
        'month',
        'month_label',
        'folder_path',
        'title',
        'category',
        'notes',
        'file_path',
        'file_name',
        'file_size',
        'file_type',
        'mime_type',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    /**
     * Previous and current month only, never earlier than PLANNING_START_MONTH (2026-11).
     */
    public static function activeMonths(): array
    {
        $current = Carbon::now('Asia/Kolkata')->startOfMonth();
        $previous = $current->copy()->subMonth();
        $floor = Carbon::createFromFormat('Y-m', self::PLANNING_START_MONTH, 'Asia/Kolkata')->startOfMonth();

        $months = [];
        foreach ([$previous, $current] as $date) {
            if ($date->lt($floor)) {
                continue;
            }
            $months[] = [
                'month' => $date->format('Y-m'),
                'label' => $date->format('F Y'),
                'folder' => $date->format('Y-m').' ('.$date->format('F Y').')',
                'is_current' => $date->equalTo($current),
                'is_previous' => $date->equalTo($previous),
            ];
        }

        // If today were before 2026-11, still include floor as fallback
        if (empty($months)) {
            $months[] = [
                'month' => $floor->format('Y-m'),
                'label' => $floor->format('F Y'),
                'folder' => $floor->format('Y-m').' ('.$floor->format('F Y').')',
                'is_current' => true,
                'is_previous' => false,
            ];
        }

        return $months;
    }

    public static function activeMonthKeys(): array
    {
        return array_column(self::activeMonths(), 'month');
    }

    public static function monthMeta(string $month): array
    {
        $date = Carbon::createFromFormat('Y-m', $month, 'Asia/Kolkata')->startOfMonth();

        return [
            'month' => $date->format('Y-m'),
            'label' => $date->format('F Y'),
            'folder' => $date->format('Y-m').' ('.$date->format('F Y').')',
        ];
    }
}
