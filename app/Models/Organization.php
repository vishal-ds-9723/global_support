<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Organization extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'custom_domain',
        'logo',
        'banner_badge',
        'banner_title',
        'banner_subtitle',
        'section_title',
        'submit_label',
        'success_message',
        'theme_color',
        'layout',
        'table_columns',
        'dashboard_config',
        'is_active',
    ];

    protected $appends = ['logo_url'];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'domain_verified_at' => 'datetime',
            'layout' => 'array',
            'table_columns' => 'array',
            'dashboard_config' => 'array',
        ];
    }

    public function fields(): HasMany
    {
        return $this->hasMany(OrganizationField::class)->orderBy('sort_order')->orderBy('id');
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(OrganizationSubmission::class);
    }

    /**
     * Is organization se connected admins.
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }

    /**
     * Super Admin ko sab organizations, baaki ko sirf connected wale.
     */
    public function scopeAccessibleBy(Builder $query, User $user): Builder
    {
        // Client ke custom domain par sirf usi organization ka data (Super Admin ke liye bhi)
        if ($tenant = static::tenant()) {
            $query->whereKey($tenant->id);
        }

        if ($user->hasRole('Super Admin')) {
            return $query;
        }

        $accessibleOrgIds = $user->getAllPermissions()
            ->filter(fn($p) => str_starts_with($p->name, 'organizations.org_') && str_ends_with($p->name, '.view'))
            ->map(fn($p) => (int) str_replace(['organizations.org_', '.view'], '', $p->name))
            ->toArray();

        if (empty($accessibleOrgIds)) {
            return $query->whereRaw('1 = 0'); // Returns no results
        }

        return $query->whereIn('id', $accessibleOrgIds);
    }

    public function isAccessibleBy(User $user): bool
    {
        if (($tenant = static::tenant()) && $tenant->id !== $this->id) {
            return false;
        }

        if ($user->hasRole('Super Admin')) {
            return true;
        }
        
        return $user->hasPermissionTo("organizations.org_{$this->id}.view");
    }

    /**
     * Request jis custom domain par aayi uska organization (main domain par null).
     */
    public static function tenant(): ?self
    {
        return app()->bound('tenant') ? app('tenant') : null;
    }

    /**
     * Saved dashboard layout, ya kuch save nahi hua to default: 4 cards + time chart + har option field ka donut.
     */
    public function resolvedDashboardConfig(): array
    {
        if ($this->dashboard_config) {
            return $this->dashboard_config;
        }

        $widgets = [
            ['id' => 'timeline', 'type' => 'timeline', 'title' => 'Registrations', 'chart' => 'area', 'range' => 'days', 'width' => 'full'],
        ];

        foreach ($this->fields()->whereIn('type', OrganizationField::OPTION_TYPES)->get() as $field) {
            $widgets[] = ['id' => 'field-'.$field->name, 'type' => 'field', 'field' => $field->name, 'title' => $field->label, 'chart' => 'donut', 'width' => 'half'];
        }

        return [
            'cards' => [
                ['id' => 'total', 'metric' => 'total', 'label' => 'Total Entries', 'color' => '#0f172a'],
                ['id' => 'today', 'metric' => 'today', 'label' => 'Today', 'color' => '#f59e0b'],
                ['id' => 'week', 'metric' => 'this_week', 'label' => 'This Week', 'color' => '#2563eb'],
                ['id' => 'month', 'metric' => 'this_month', 'label' => 'This Month', 'color' => '#059669'],
            ],
            'widgets' => $widgets,
        ];
    }

    public function getLogoUrlAttribute(): ?string
    {
        return $this->logo ? asset($this->logo) : null;
    }
}
