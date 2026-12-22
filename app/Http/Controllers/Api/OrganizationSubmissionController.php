<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\OrganizationField;
use App\Models\OrganizationSubmission;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class OrganizationSubmissionController extends Controller
{
    public function index(Request $request, Organization $organization)
    {
        $query = $this->filteredQuery($request, $organization);

        $submissions = (clone $query);
        
        $sort = $request->input('sort', 'newest');
        switch ($sort) {
            case 'oldest':
                $submissions->oldest();
                break;
            case 'id_asc':
                $submissions->orderBy('id', 'asc');
                break;
            case 'id_desc':
                $submissions->orderBy('id', 'desc');
                break;
            case 'az':
                // Submissions store dynamic data in a JSON column 'data'. Sorting by A-Z globally might be complex or context-dependent.
                // Assuming we might want to sort by 'id' if there's no fixed name column, but if there is a 'name' key in JSON:
                $submissions->orderByRaw("LOWER(JSON_EXTRACT(data, '$.name')) ASC");
                break;
            case 'za':
                $submissions->orderByRaw("LOWER(JSON_EXTRACT(data, '$.name')) DESC");
                break;
            case 'newest':
            default:
                $submissions->latest();
                break;
        }

        $submissions = $submissions->paginate(min($request->integer('per_page', 10), 100000));

        $all = $organization->submissions();

        return response()->json([
            'success' => true,
            'data' => $submissions,
            'stats' => [
                'total' => (clone $all)->count(),
                'today' => (clone $all)->whereDate('created_at', today())->count(),
                'this_week' => (clone $all)->where('created_at', '>=', now()->startOfWeek())->count(),
                'this_month' => (clone $all)->where('created_at', '>=', now()->startOfMonth())->count(),
                'filtered' => $submissions->total(),
            ],
        ]);
    }

    /**
     * Admin dashboard: config ke hisaab se cards, time charts, field breakdown aur recent entries ka data.
     */
    public function analytics(Request $request, Organization $organization)
    {
        $submissions = $organization->submissions();
        $config = $organization->resolvedDashboardConfig();
        $fields = $organization->fields()->get()->keyBy('name');

        // Option fields hamesha (cards "field = option" ke liye bhi), baaki fields sirf jo kisi chart me use hue (top 10 values)
        $widgetFields = collect($config['widgets'] ?? [])->where('type', 'field')->pluck('field')->filter();
        $tallyFields = $fields->filter(fn ($f) => in_array($f->type, OrganizationField::OPTION_TYPES) || $widgetFields->contains($f->name));

        $tallies = $tallyFields->map(fn ($f) => in_array($f->type, OrganizationField::OPTION_TYPES) ? array_fill_keys($f->options ?? [], 0) : [])->all();

        if ($tallyFields->isNotEmpty()) {
            (clone $submissions)->select(['id', 'data'])->lazyById(500)->each(function ($submission) use (&$tallies, $fields) {
                foreach ($tallies as $name => $counts) {
                    $isOption = in_array($fields[$name]->type, OrganizationField::OPTION_TYPES);

                    foreach ((array) ($submission->data[$name] ?? []) as $value) {
                        $value = trim((string) $value);
                        if ($value === '' || ($isOption && ! array_key_exists($value, $counts))) {
                            continue;
                        }
                        $tallies[$name][$value] = ($tallies[$name][$value] ?? 0) + 1;
                    }
                }
            });
        }

        $distributions = collect($tallies)->map(function ($counts, $name) use ($fields) {
            if (! in_array($fields[$name]->type, OrganizationField::OPTION_TYPES)) {
                arsort($counts);
                $counts = array_slice($counts, 0, 10, true);
            }

            return collect($counts)->map(fn ($count, $option) => ['name' => (string) $option, 'value' => $count])->values();
        });

        $recentLimit = (int) collect($config['widgets'] ?? [])->where('type', 'recent')->max('limit');

        return response()->json([
            'success' => true,
            'data' => [
                'config' => $config,
                'fields' => $fields->values()->map->only(['name', 'label', 'type', 'options']),
                'table_columns' => $organization->table_columns,
                'stats' => [
                    'total' => (clone $submissions)->count(),
                    'today' => (clone $submissions)->whereDate('created_at', today())->count(),
                    'this_week' => (clone $submissions)->where('created_at', '>=', now()->startOfWeek())->count(),
                    'this_month' => (clone $submissions)->where('created_at', '>=', now()->startOfMonth())->count(),
                ],
                'chart_data' => [
                    'hours' => $this->hourlyChart($submissions),
                    'days' => $this->dailyChart($submissions),
                    'weeks' => $this->weeklyChart($submissions),
                ],
                'distributions' => $distributions,
                'recent' => $recentLimit > 0 ? (clone $submissions)->latest()->limit(min($recentLimit, 50))->get(['id', 'data', 'created_at']) : [],
            ],
        ]);
    }

    private function hourlyChart($submissions): array
    {
        // Kal + aaj, har ghante ka count
        $counts = (clone $submissions)
            ->where('created_at', '>=', today()->subDay())
            ->selectRaw('DATE(created_at) as d, HOUR(created_at) as h, COUNT(*) as c')
            ->groupBy('d', 'h')
            ->get()
            ->mapWithKeys(fn ($row) => [$row->d.'-'.(int) $row->h => (int) $row->c]);

        $data = [];
        foreach ([today()->subDay(), today()] as $day) {
            $lastHour = $day->isToday() ? now()->hour : 23;
            for ($h = 0; $h <= $lastHour; $h++) {
                $data[] = [
                    'time' => ($day->isToday() ? 'Today ' : 'Yesterday ').sprintf('%02d:00', $h),
                    'count' => $counts[$day->toDateString().'-'.$h] ?? 0,
                ];
            }
        }

        return $data;
    }

    private function dailyChart($submissions): array
    {
        $counts = (clone $submissions)
            ->where('created_at', '>=', today()->subDays(6))
            ->selectRaw('DATE(created_at) as d, COUNT(*) as c')
            ->groupBy('d')
            ->pluck('c', 'd');

        $data = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = today()->subDays($i);
            $data[] = ['time' => $date->format('M d'), 'count' => (int) ($counts[$date->toDateString()] ?? 0)];
        }

        return $data;
    }

    private function weeklyChart($submissions): array
    {
        $data = [];
        for ($i = 3; $i >= 0; $i--) {
            $start = now()->subWeeks($i)->startOfWeek();
            $end = now()->subWeeks($i)->endOfWeek();
            $data[] = [
                'time' => 'Week of '.$start->format('M d'),
                'count' => (clone $submissions)->whereBetween('created_at', [$start, $end])->count(),
            ];
        }

        return $data;
    }

    /**
     * Saare (accessible) organizations ki entries ek table me. Har organization ke fields alag hote hain,
     * isliye har row ka Name / Email / Phone us organization ke fields se nikalte hain.
     */
    public function all(Request $request)
    {
        $organizations = Organization::accessibleBy($request->user())->with('fields')->get(['id', 'name', 'slug']);
        $orgIds = $organizations->pluck('id');

        $query = OrganizationSubmission::query()
            ->whereIn('organization_id', $request->filled('organization_id') ? $orgIds->intersect([(int) $request->organization_id]) : $orgIds)
            ->when($request->search, fn ($q, $search) => $q->whereRaw('LOWER(CAST(data AS CHAR)) LIKE ?', ['%'.mb_strtolower($search).'%']))
            ->when($request->date_from, fn ($q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($request->date_to, fn ($q, $date) => $q->whereDate('created_at', '<=', $date));

        $page = (clone $query)->latest()->paginate(min($request->integer('per_page', 10), 100000));

        $keys = $organizations->mapWithKeys(fn ($org) => [$org->id => $this->summaryKeys($org->fields)]);

        $page->getCollection()->transform(function (OrganizationSubmission $s) use ($keys) {
            $k = $keys[$s->organization_id];
            $value = fn ($key) => $key ? (is_array($s->data[$key] ?? null) ? implode(', ', $s->data[$key]) : ($s->data[$key] ?? null)) : null;

            return [
                'id' => $s->id,
                'organization_id' => $s->organization_id,
                'name' => $value($k['name']),
                'email' => $value($k['email']),
                'phone' => $value($k['phone']),
                'data' => $s->data,
                'created_at' => $s->created_at,
            ];
        });

        $all = OrganizationSubmission::whereIn('organization_id', $orgIds);

        return response()->json([
            'success' => true,
            'data' => $page,
            'organizations' => $organizations->map(fn ($org) => [
                'id' => $org->id,
                'name' => $org->name,
                'slug' => $org->slug,
                'fields' => $org->fields->map->only(['name', 'label'])->values(),
            ])->values(),
            'stats' => [
                'total' => (clone $all)->count(),
                'today' => (clone $all)->whereDate('created_at', today())->count(),
                'this_week' => (clone $all)->where('created_at', '>=', now()->startOfWeek())->count(),
                'this_month' => (clone $all)->where('created_at', '>=', now()->startOfMonth())->count(),
            ],
        ]);
    }

    /**
     * Kaunsa field naam / email / phone hai: email & tel type se, naam "full_name"/"name" ya "...name" wale text field se.
     */
    private function summaryKeys($fields): array
    {
        $text = $fields->where('type', 'text');
        $name = $text->first(fn ($f) => in_array($f->name, ['full_name', 'name', 'participant_name']))
            ?? $text->first(fn ($f) => str_contains($f->name, 'name') && ! str_contains($f->name, 'company') && ! str_contains($f->name, 'organization'))
            ?? $text->first();

        return [
            'name' => $name?->name,
            'email' => $fields->firstWhere('type', 'email')?->name,
            'phone' => $fields->firstWhere('type', 'tel')?->name,
        ];
    }

    public function destroy(Organization $organization, OrganizationSubmission $submission)
    {
        abort_unless($submission->organization_id === $organization->id, 404);

        $submission->delete();

        return response()->json(['success' => true, 'message' => 'Submission deleted successfully']);
    }

    public function update(Request $request, Organization $organization, OrganizationSubmission $submission)
    {
        abort_unless($submission->organization_id === $organization->id, 404);

        $data = $request->input('data', []);
        
        // Update the JSON data directly
        $submission->update(['data' => $data]);

        return response()->json(['success' => true, 'message' => 'Submission updated successfully', 'data' => $submission]);
    }

    /**
     * Search, date range aur dropdown/radio/checkbox field filters (filters[field_key]=value).
     */
    private function filteredQuery(Request $request, Organization $organization): Builder
    {
        $filterable = $organization->fields()
            ->whereIn('type', OrganizationField::OPTION_TYPES)
            ->pluck('type', 'name');

        $query = $organization->submissions()->getQuery()
            ->when($request->search, fn ($q, $search) => $q->whereRaw('LOWER(CAST(data AS CHAR)) LIKE ?', ['%'.mb_strtolower($search).'%']))
            ->when($request->date_from, fn ($q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($request->date_to, fn ($q, $date) => $q->whereDate('created_at', '<=', $date));

        foreach ((array) $request->input('filters', []) as $name => $value) {
            // Sirf is organization ke option fields par filter (key JSON path me jati hai, isliye whitelist)
            if ($value === null || $value === '' || ! $filterable->has($name)) {
                continue;
            }

            if ($filterable[$name] === 'checkbox') {
                $query->whereJsonContains("data->{$name}", $value);
            } else {
                $query->where("data->{$name}", $value);
            }
        }

        return $query;
    }
}
