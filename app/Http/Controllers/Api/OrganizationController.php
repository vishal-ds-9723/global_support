<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class OrganizationController extends Controller
{
    /**
     * Naye organization me ye fields default aate hain (main registration form jaise), baad me edit kar sakte hain.
     */
    private const DEFAULT_FIELDS = [
        ['label' => 'Participant Type', 'name' => 'participant_type', 'type' => 'select', 'options' => ['Company', 'Individual'], 'is_required' => true],
        ['label' => 'Company Name', 'name' => 'company_name', 'type' => 'text', 'placeholder' => 'Enter company name', 'max_length' => 250, 'show_if_field' => 'participant_type', 'show_if_value' => 'Company'],
        ['label' => 'Full Name', 'name' => 'full_name', 'type' => 'text', 'placeholder' => 'Enter your full name', 'is_required' => true, 'min_length' => 2, 'max_length' => 150],
        ['label' => 'Designation', 'name' => 'designation', 'type' => 'text', 'placeholder' => 'Enter designation', 'max_length' => 150, 'show_if_field' => 'participant_type', 'show_if_value' => 'Company'],
        ['label' => 'Contact Number', 'name' => 'contact', 'type' => 'tel', 'placeholder' => 'Enter contact number', 'is_required' => true],
        ['label' => 'Email Address', 'name' => 'email', 'type' => 'email', 'placeholder' => 'Enter email address', 'is_required' => true, 'max_length' => 150],
        ['label' => 'Address', 'name' => 'address', 'type' => 'textarea', 'placeholder' => 'Enter your complete address', 'is_required' => true, 'max_length' => 500, 'width' => 'full'],
    ];

    public function index(Request $request)
    {
        $organizations = Organization::accessibleBy($request->user())
            ->withCount(['fields', 'submissions', 'users'])
            ->when($request->search, fn ($q, $search) => $q->where('name', 'like', "%{$search}%"))
            ->latest()
            ->get();

        return response()->json(['success' => true, 'data' => $organizations]);
    }

    public function show(Organization $organization)
    {
        return response()->json([
            'success' => true,
            'data' => $organization->load(['fields', 'users'])->loadCount('submissions'),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validateOrganization($request);

        $organization = DB::transaction(function () use ($request, $validated) {
            $organization = Organization::create($this->prepareData($request, $validated));

            // Super Admin ke alawa koi banaye to wo khud connect ho jaye, warna use dikhega hi nahi
            if (! $request->user()->hasRole('Super Admin')) {
                $organization->users()->attach($request->user()->id);
            }

            if ($request->boolean('with_default_fields', true)) {
                foreach (self::DEFAULT_FIELDS as $index => $field) {
                    $organization->fields()->create($field + ['sort_order' => $index + 1]);
                }
            }

            return $organization;
        });

        return response()->json([
            'success' => true,
            'message' => 'Organization created successfully',
            'data' => $organization->load('fields'),
        ], 201);
    }

    /**
     * Logo upload ki wajah se update bhi POST (multipart) se aata hai.
     */
    public function update(Request $request, Organization $organization)
    {
        $validated = $this->validateOrganization($request, $organization);

        $organization->update($this->prepareData($request, $validated, $organization));

        return response()->json([
            'success' => true,
            'message' => 'Organization updated successfully',
            'data' => $organization->fresh()->load('fields'),
        ]);
    }

    /**
     * Dashboard ke folders: har organization ki entries ka summary.
     */
    public function summary(Request $request)
    {
        $organizations = Organization::accessibleBy($request->user())->withCount([
            'submissions',
            'submissions as today_count' => fn ($q) => $q->whereDate('created_at', today()),
        ])
            ->withMax('submissions as last_submission_at', 'created_at')
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'logo', 'theme_color', 'is_active']);

        return response()->json(['success' => true, 'data' => $organizations]);
    }

    /**
     * Data table me kaunse fields (columns) dikhane hain.
     */
    public function updateTableColumns(Request $request, Organization $organization)
    {
        $validated = $request->validate([
            'columns' => 'present|array',
            'columns.*' => ['string', Rule::exists('organization_fields', 'name')->where('organization_id', $organization->id)],
        ]);

        $organization->update(['table_columns' => array_values(array_unique($validated['columns']))]);

        return response()->json(['success' => true, 'data' => $organization->table_columns]);
    }

    /**
     * Connected admins + baaki users ki list (connect karne ke liye).
     */
    public function users(Organization $organization)
    {
        $connectedIds = $organization->users()->pluck('users.id');

        $users = User::with('roles:id,name')
            ->orderBy('name')
            ->get(['id', 'name', 'email'])
            ->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->getRoleNames(),
                'is_super_admin' => $user->hasRole('Super Admin'),
                'connected' => $connectedIds->contains($user->id),
            ]);

        return response()->json(['success' => true, 'data' => $users]);
    }

    public function syncUsers(Request $request, Organization $organization)
    {
        $validated = $request->validate([
            'user_ids' => 'present|array',
            'user_ids.*' => 'integer|exists:users,id',
        ]);

        $userIds = collect($validated['user_ids']);

        // Non super admin khud ko disconnect karega to access kho dega, isliye use rehne do
        if (! $request->user()->hasRole('Super Admin')) {
            $userIds->push($request->user()->id);
        }

        $organization->users()->sync($userIds->unique()->values());

        return response()->json([
            'success' => true,
            'message' => 'Admins updated successfully',
            'data' => $organization->users()->get(['users.id', 'name', 'email']),
        ]);
    }

    /**
     * Admin dashboard ka layout save karo. reset=true se default layout wapas.
     */
    public function updateDashboardConfig(Request $request, Organization $organization)
    {
        if ($request->boolean('reset')) {
            $organization->update(['dashboard_config' => null]);

            return response()->json(['success' => true, 'data' => $organization->resolvedDashboardConfig()]);
        }

        $fieldNames = $organization->fields()->pluck('name')->all();
        $metricPattern = '/^(total|today|this_week|this_month|option:[a-z][a-z0-9_]*:.+)$/';

        $validated = $request->validate([
            'cards' => 'present|array|max:12',
            'cards.*.id' => 'required|string|max:50',
            'cards.*.metric' => ['required', 'string', 'max:300', "regex:{$metricPattern}"],
            'cards.*.label' => 'required|string|max:100',
            'cards.*.color' => ['required', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'widgets' => 'present|array|max:20',
            'widgets.*.id' => 'required|string|max:50',
            'widgets.*.type' => ['required', Rule::in(['timeline', 'field', 'recent'])],
            'widgets.*.title' => 'required|string|max:100',
            'widgets.*.width' => ['required', Rule::in(['half', 'full'])],
            'widgets.*.chart' => ['nullable', Rule::in(['area', 'line', 'bar', 'pie', 'donut', 'hbar'])],
            'widgets.*.range' => ['nullable', Rule::in(['hours', 'days', 'weeks'])],
            'widgets.*.field' => ['nullable', 'required_if:widgets.*.type,field', Rule::in($fieldNames)],
            'widgets.*.limit' => 'nullable|integer|min:1|max:50',
        ], [
            'cards.*.metric.regex' => 'Please choose a valid value for every card.',
            'widgets.*.field.required_if' => 'Please choose a field for every field chart.',
        ]);

        $organization->update(['dashboard_config' => [
            'cards' => array_values($validated['cards']),
            'widgets' => array_values($validated['widgets']),
        ]]);

        return response()->json(['success' => true, 'message' => 'Dashboard saved', 'data' => $organization->dashboard_config]);
    }

    /**
     * Preview ke design mode se: sirf jo bheja gaya wahi update (logo, header texts, layout).
     */
    public function updateDesign(Request $request, Organization $organization)
    {
        if (is_string($request->input('layout'))) {
            $request->merge(['layout' => json_decode($request->input('layout'), true)]);
        }

        // Ye values seedha CSS me jati hain, isliye har key ka strict validation (colors hex, numbers range, baaki enum)
        $color = ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'];
        $align = Rule::in(['left', 'center', 'right']);

        $validated = $request->validate([
            'logo' => 'nullable|image|mimes:png,jpg,jpeg,webp,svg|max:2048',
            'remove_logo' => 'nullable|boolean',
            'banner_image' => 'nullable|image|mimes:png,jpg,jpeg,webp|max:4096',
            'remove_banner_image' => 'nullable|boolean',
            'banner_badge' => 'sometimes|nullable|string|max:255',
            'banner_title' => 'sometimes|nullable|string|max:255',
            'banner_subtitle' => 'sometimes|nullable|string|max:255',
            'section_title' => 'sometimes|nullable|string|max:255',
            'submit_label' => 'sometimes|nullable|string|max:100',

            'layout' => 'sometimes|array:logo_align,logo_height,logo_height_m,header_order,page,banner,heading,button',
            'layout.logo_align' => ['sometimes', $align],
            'layout.logo_height' => 'sometimes|integer|min:30|max:300',
            'layout.logo_height_m' => 'sometimes|integer|min:30|max:300',
            'layout.header_order' => 'sometimes|array|size:2',
            'layout.header_order.*' => ['distinct', Rule::in(['logo', 'banner'])],

            'layout.page' => 'sometimes|array:bg,bg2,form_bg,label_color,accent,input_radius,card_radius',
            'layout.page.bg' => $color,
            'layout.page.bg2' => $color,
            'layout.page.form_bg' => $color,
            'layout.page.label_color' => $color,
            'layout.page.accent' => $color,
            'layout.page.input_radius' => 'sometimes|integer|min:0|max:30',
            'layout.page.card_radius' => 'sometimes|integer|min:0|max:40',

            'layout.banner' => 'sometimes|array:bg_type,bg,bg2,angle,image,overlay,text_color,subtitle_color,badge_bg,badge_color,align,radius,full_width,font,pad,pad_m,title_size,title_size_m,subtitle_size,subtitle_size_m',
            'layout.banner.bg_type' => ['sometimes', Rule::in(['solid', 'gradient', 'image'])],
            'layout.banner.bg' => $color,
            'layout.banner.bg2' => $color,
            'layout.banner.angle' => 'sometimes|integer|min:0|max:360',
            'layout.banner.image' => ['nullable', 'regex:/^uploads\/organizations\/[A-Za-z0-9]+\.(png|jpe?g|webp)$/'],
            'layout.banner.overlay' => 'sometimes|integer|min:0|max:90',
            'layout.banner.text_color' => $color,
            'layout.banner.subtitle_color' => $color,
            'layout.banner.badge_bg' => $color,
            'layout.banner.badge_color' => $color,
            'layout.banner.align' => ['sometimes', $align],
            'layout.banner.radius' => 'sometimes|integer|min:0|max:60',
            'layout.banner.full_width' => 'sometimes|boolean',
            'layout.banner.font' => ['sometimes', Rule::in(['serif', 'sans'])],
            'layout.banner.pad' => 'sometimes|integer|min:8|max:200',
            'layout.banner.pad_m' => 'sometimes|integer|min:8|max:200',
            'layout.banner.title_size' => 'sometimes|integer|min:12|max:80',
            'layout.banner.title_size_m' => 'sometimes|integer|min:12|max:80',
            'layout.banner.subtitle_size' => 'sometimes|integer|min:8|max:40',
            'layout.banner.subtitle_size_m' => 'sometimes|integer|min:8|max:40',

            'layout.heading' => 'sometimes|array:color,align,underline,size,size_m',
            'layout.heading.color' => $color,
            'layout.heading.align' => ['sometimes', $align],
            'layout.heading.underline' => 'sometimes|boolean',
            'layout.heading.size' => 'sometimes|integer|min:12|max:60',
            'layout.heading.size_m' => 'sometimes|integer|min:12|max:60',

            'layout.button' => 'sometimes|array:align,align_m,bg,color,radius,width,font_size,pad,uppercase',
            'layout.button.align' => ['sometimes', Rule::in(['left', 'center', 'right', 'full'])],
            'layout.button.align_m' => ['sometimes', Rule::in(['left', 'center', 'right', 'full'])],
            'layout.button.bg' => $color,
            'layout.button.color' => $color,
            'layout.button.radius' => 'sometimes|integer|min:0|max:40',
            'layout.button.width' => 'sometimes|integer|min:80|max:800',
            'layout.button.font_size' => 'sometimes|integer|min:10|max:32',
            'layout.button.pad' => 'sometimes|integer|min:4|max:40',
            'layout.button.uppercase' => 'sometimes|boolean',
        ]);

        $data = collect($validated)->only(['banner_badge', 'banner_title', 'banner_subtitle', 'section_title', 'submit_label'])->all();

        if (array_key_exists('section_title', $data)) {
            $data['section_title'] = $data['section_title'] ?: 'Participant Details';
        }
        if (array_key_exists('submit_label', $data)) {
            $data['submit_label'] = $data['submit_label'] ?: 'Register';
        }

        $layout = $organization->layout ?? [];
        if (isset($validated['layout'])) {
            $layout = array_replace_recursive($layout, $validated['layout']);
        }

        // Banner ki background image
        $oldBannerImage = $organization->layout['banner']['image'] ?? null;
        if ($request->boolean('remove_banner_image') || $request->hasFile('banner_image')) {
            if ($oldBannerImage && File::exists(public_path($oldBannerImage))) {
                File::delete(public_path($oldBannerImage));
            }
            $layout['banner']['image'] = $request->hasFile('banner_image') ? $this->storeLogo($request->file('banner_image')) : null;
            if ($request->hasFile('banner_image')) {
                $layout['banner']['bg_type'] = 'image';
            }
        }

        if (isset($validated['layout']) || $request->hasFile('banner_image') || $request->boolean('remove_banner_image')) {
            $data['layout'] = $layout;
        }

        if ($request->boolean('remove_logo')) {
            $this->deleteLogo($organization);
            $data['logo'] = null;
        }

        if ($request->hasFile('logo')) {
            $this->deleteLogo($organization);
            $data['logo'] = $this->storeLogo($request->file('logo'));
        }

        $organization->update($data);

        return response()->json(['success' => true, 'data' => $organization->fresh()->load('fields')]);
    }

    /**
     * Client ka domain DNS me hamare server par point ho raha hai ya nahi.
     */
    public function domainStatus(Organization $organization)
    {
        $domain = $organization->custom_domain;
        $serverIp = config('app.server_ip');

        if (! $domain) {
            return response()->json(['success' => true, 'data' => ['status' => 'none']]);
        }

        // *.localhost browser khud 127.0.0.1 par bhejta hai: local testing, DNS ki zaroorat nahi
        if (str_ends_with($domain, '.localhost')) {
            return response()->json(['success' => true, 'data' => [
                'status' => 'local',
                'domain' => $domain,
                'verified_at' => $organization->domain_verified_at,
            ]]);
        }

        $records = @dns_get_record($domain, DNS_A | DNS_CNAME) ?: [];
        $ips = collect($records)->where('type', 'A')->pluck('ip')->values();
        $cname = collect($records)->where('type', 'CNAME')->pluck('target')->first();

        $status = $ips->isEmpty() && ! $cname ? 'not_found'
            : ($serverIp ? ($ips->contains($serverIp) ? 'pointing' : 'wrong_ip') : 'unknown_server_ip');

        return response()->json(['success' => true, 'data' => [
            'status' => $status,
            'domain' => $domain,
            'ips' => $ips,
            'cname' => $cname,
            'server_ip' => $serverIp,
            'verified_at' => $organization->domain_verified_at,
        ]]);
    }

    public function destroy(Organization $organization)
    {
        $this->deleteLogo($organization);

        $bannerImage = $organization->layout['banner']['image'] ?? null;
        if ($bannerImage && File::exists(public_path($bannerImage))) {
            File::delete(public_path($bannerImage));
        }

        $organization->delete();

        return response()->json(['success' => true, 'message' => 'Organization deleted successfully']);
    }

    private function validateOrganization(Request $request, ?Organization $organization = null): array
    {
        // "https://Register.ABC.com/form" -> "register.abc.com"
        if ($request->filled('custom_domain')) {
            $domain = strtolower(trim($request->input('custom_domain')));
            $domain = preg_replace('#^[a-z]+://#', '', $domain);
            $domain = rtrim(explode('/', $domain)[0], '.');
            $request->merge(['custom_domain' => explode(':', $domain)[0]]);
        }

        return $request->validate([
            'name' => 'required|string|max:255',
            'slug' => ['nullable', 'string', 'max:255', 'alpha_dash', Rule::unique('organizations', 'slug')->ignore($organization?->id)],
            'custom_domain' => [
                'nullable', 'string', 'max:253',
                'regex:/^(?=.{1,253}$)(?!-)([a-z0-9-]{1,63}(?<!-)\.)+[a-z0-9-]{2,63}$/',
                Rule::notIn(config('app.main_domains')),
                Rule::unique('organizations', 'custom_domain')->ignore($organization?->id),
            ],
            'logo' => 'nullable|image|mimes:png,jpg,jpeg,webp,svg|max:2048',
            'remove_logo' => 'nullable|boolean',
            'banner_badge' => 'nullable|string|max:255',
            'banner_title' => 'nullable|string|max:255',
            'banner_subtitle' => 'nullable|string|max:255',
            'section_title' => 'nullable|string|max:255',
            'submit_label' => 'nullable|string|max:100',
            'success_message' => 'nullable|string|max:255',
            'theme_color' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'is_active' => 'nullable|boolean',
        ]);
    }

    private function prepareData(Request $request, array $validated, ?Organization $organization = null): array
    {
        $data = collect($validated)->except(['logo', 'remove_logo'])->all();

        if (array_key_exists('custom_domain', $validated) && $validated['custom_domain'] !== ($organization?->custom_domain)) {
            $data['domain_verified_at'] = null; // naya domain: dobara connect hona chahiye
        }

        $data['slug'] = $this->uniqueSlug($validated['slug'] ?? null ?: $validated['name'], $organization?->id);
        $data['section_title'] = $validated['section_title'] ?? null ?: 'Participant Details';
        $data['submit_label'] = $validated['submit_label'] ?? null ?: 'Register';
        $data['theme_color'] = $validated['theme_color'] ?? null ?: '#002B54';
        $data['is_active'] = $request->boolean('is_active', $organization?->is_active ?? true);

        if ($organization && $request->boolean('remove_logo')) {
            $this->deleteLogo($organization);
            $data['logo'] = null;
        }

        if ($request->hasFile('logo')) {
            if ($organization) {
                $this->deleteLogo($organization);
            }

            $data['logo'] = $this->storeLogo($request->file('logo'));
        }

        return $data;
    }

    private function storeLogo($file): string
    {
        $filename = Str::random(20).'.'.$file->getClientOriginalExtension();
        $file->move(public_path('uploads/organizations'), $filename);

        return 'uploads/organizations/'.$filename;
    }

    private function uniqueSlug(string $value, ?int $ignoreId = null): string
    {
        $base = Str::slug($value) ?: 'organization';
        $slug = $base;
        $i = 2;

        while (Organization::where('slug', $slug)->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = $base.'-'.$i++;
        }

        return $slug;
    }

    private function deleteLogo(Organization $organization): void
    {
        if ($organization->logo && File::exists(public_path($organization->logo))) {
            File::delete(public_path($organization->logo));
        }
    }
}
