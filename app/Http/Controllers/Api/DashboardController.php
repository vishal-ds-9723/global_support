<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Organization;
use App\Models\OrganizationSubmission;
use App\Models\Participant;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function statistics(Request $request)
    {
        $today = Carbon::today();
        $thisMonth = Carbon::now()->month;
        $thisYear = Carbon::now()->year;
        $typeFilter = $request->query('type');

        $query = Participant::query();
        if ($typeFilter && in_array($typeFilter, ['Company', 'Individual'])) {
            $query->where('participant_type', $typeFilter);
        }

        $totalParticipants = (clone $query)->count();
        $companyParticipants = (clone $query)->where('participant_type', 'Company')->count();
        $individualParticipants = (clone $query)->where('participant_type', 'Individual')->count();

        $todayTotal = (clone $query)->whereDate('created_at', $today)->count();
        $todayCompanies = (clone $query)->where('participant_type', 'Company')->whereDate('created_at', $today)->count();
        $todayIndividuals = (clone $query)->where('participant_type', 'Individual')->whereDate('created_at', $today)->count();

        $thisMonthTotal = (clone $query)->whereMonth('created_at', $thisMonth)->whereYear('created_at', $thisYear)->count();

        return response()->json([
            'success' => true,
            'data' => [
                'total_participants' => $totalParticipants,
                'total_companies' => $companyParticipants,
                'total_individuals' => $individualParticipants,
                'today_total' => $todayTotal,
                'today_companies' => $todayCompanies,
                'today_individuals' => $todayIndividuals,
                'this_month' => $thisMonthTotal,
            ]
        ]);
    }

    public function recentParticipants(Request $request)
    {
        $typeFilter = $request->query('type');
        
        $query = Participant::with('company')->orderBy('created_at', 'desc');
        
        if ($typeFilter && in_array($typeFilter, ['Company', 'Individual'])) {
            $query->where('participant_type', $typeFilter);
        }

        // Fetch all matching participants (for simplicity, we can just get them all if it's small, or paginate)
        // Since the user wants to see all data in the table, let's just get all of them instead of limit(10)
        $participants = $query->get();

        return response()->json([
            'success' => true,
            'data' => $participants
        ]);
    }

    public function analytics(Request $request)
    {
        $filter = $request->query('filter', 'hours'); // 'hours', 'days', 'weeks'
        
        $companyCount = Participant::where('participant_type', 'Company')->count();
        $individualCount = Participant::where('participant_type', 'Individual')->count();

        $chartData = [];

        if ($filter === 'hours') {
            $today = Carbon::today();
            $yesterday = Carbon::yesterday();

            for ($i = 0; $i < 24; $i++) {
                $count = Participant::whereDate('created_at', $yesterday)
                                    ->whereRaw('HOUR(created_at) = ?', [$i])
                                    ->count();
                $chartData[] = [
                    'time' => 'Yesterday ' . sprintf('%02d:00', $i),
                    'count' => $count
                ];
            }

            $currentHour = Carbon::now()->hour;
            for ($i = 0; $i <= $currentHour; $i++) {
                $count = Participant::whereDate('created_at', $today)
                                    ->whereRaw('HOUR(created_at) = ?', [$i])
                                    ->count();
                $chartData[] = [
                    'time' => 'Today ' . sprintf('%02d:00', $i),
                    'count' => $count
                ];
            }
        } elseif ($filter === 'days') {
            for ($i = 6; $i >= 0; $i--) {
                $date = Carbon::today()->subDays($i);
                $count = Participant::whereDate('created_at', $date)->count();
                $chartData[] = [
                    'time' => $date->format('M d'),
                    'count' => $count
                ];
            }
        } elseif ($filter === 'weeks') {
            for ($i = 3; $i >= 0; $i--) {
                $startOfWeek = Carbon::now()->subWeeks($i)->startOfWeek();
                $endOfWeek = Carbon::now()->subWeeks($i)->endOfWeek();
                $count = Participant::whereBetween('created_at', [$startOfWeek, $endOfWeek])->count();
                $chartData[] = [
                    'time' => 'Week of ' . $startOfWeek->format('M d'),
                    'count' => $count
                ];
            }
        }

        return response()->json([
            'success' => true,
            'data' => [
                'type_distribution' => [
                    'Company' => $companyCount,
                    'Individual' => $individualCount
                ],
                'chart_data' => $chartData,
            ]
        ]);
    }

    /**
     * Super Admin overview: Main form + saare organizations ka milaa-jula data (cards, source-wise timeline, ranking, latest entries).
     */
    public function overview(Request $request)
    {
        $organizations = Organization::accessibleBy($request->user())
            ->with('fields:id,organization_id,name,type')
            ->withCount([
                'submissions',
                'submissions as today_count' => fn ($q) => $q->whereDate('created_at', today()),
            ])
            ->orderByDesc('submissions_count')
            ->get(['id', 'name', 'slug', 'theme_color', 'is_active']);

        $orgIds = $organizations->pluck('id');
        $submissions = fn () => OrganizationSubmission::whereIn('organization_id', $orgIds);

        $count = fn ($from) => Participant::where('created_at', '>=', $from)->count() + $submissions()->where('created_at', '>=', $from)->count();

        $sources = collect([[
            'key' => 'main',
            'name' => 'Main Form',
            'total' => Participant::count(),
            'today' => Participant::whereDate('created_at', today())->count(),
            'is_active' => true,
        ]])->merge($organizations->map(fn ($org) => [
            'key' => 'org-'.$org->id,
            'id' => $org->id,
            'name' => $org->name,
            'total' => $org->submissions_count,
            'today' => $org->today_count,
            'is_active' => $org->is_active,
        ]));

        // Timeline me sabse zyada entries wale 5 sources alag, baaki "Others"
        $seriesKeys = $sources->sortByDesc('total')->take(5)->pluck('key')->all();
        $seriesFor = fn ($key) => in_array($key, $seriesKeys) ? $key : 'others';

        $hourly = $this->bucketCounts($submissions, today()->subDay(), true);
        $daily = $this->bucketCounts($submissions, today()->subWeeks(3)->startOfWeek(), false);

        $point = function (array $keys, array $counts) use ($seriesFor) {
            $row = ['total' => 0];
            foreach ($keys as $k) {
                foreach ($counts[$k] ?? [] as $source => $n) {
                    $s = $seriesFor($source);
                    $row[$s] = ($row[$s] ?? 0) + $n;
                    $row['total'] += $n;
                }
            }

            return $row;
        };

        $timeline = ['hours' => [], 'days' => [], 'weeks' => []];
        foreach ([today()->subDay(), today()] as $day) {
            $last = $day->isToday() ? now()->hour : 23;
            for ($h = 0; $h <= $last; $h++) {
                $timeline['hours'][] = ['time' => ($day->isToday() ? 'Today ' : 'Yesterday ').sprintf('%02d:00', $h)]
                    + $point([$day->toDateString().' '.$h], $hourly);
            }
        }
        for ($i = 6; $i >= 0; $i--) {
            $date = today()->subDays($i);
            $timeline['days'][] = ['time' => $date->format('M d')] + $point([$date->toDateString()], $daily);
        }
        for ($i = 3; $i >= 0; $i--) {
            $start = now()->subWeeks($i)->startOfWeek();
            $keys = collect(range(0, 6))->map(fn ($d) => $start->copy()->addDays($d)->toDateString())->all();
            $timeline['weeks'][] = ['time' => 'Week of '.$start->format('M d')] + $point($keys, $daily);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => [
                    'total' => $sources->sum('total'),
                    'today' => $sources->sum('today'),
                    'this_week' => $count(now()->startOfWeek()),
                    'this_month' => $count(now()->startOfMonth()),
                    'active_forms' => 1 + $organizations->where('is_active', true)->count(),
                ],
                'sources' => $sources->values(),
                'series' => collect($seriesKeys)
                    ->map(fn ($k) => ['key' => $k, 'name' => $sources->firstWhere('key', $k)['name']])
                    ->when($sources->count() > count($seriesKeys), fn ($c) => $c->push(['key' => 'others', 'name' => 'Others']))
                    ->values(),
                'timeline' => $timeline,
                'recent' => $this->recentEntries($organizations, $submissions),
            ],
        ]);
    }

    /**
     * [bucket => [source_key => count]]; bucket = "Y-m-d" ya hourly ho to "Y-m-d H".
     */
    private function bucketCounts(callable $submissions, $from, bool $hourly): array
    {
        $select = $hourly ? 'DATE(created_at) as d, HOUR(created_at) as h, COUNT(*) as c' : 'DATE(created_at) as d, COUNT(*) as c';
        $group = $hourly ? ['d', 'h'] : ['d'];
        $key = fn ($row) => $hourly ? $row->d.' '.(int) $row->h : $row->d;

        $buckets = [];
        foreach (Participant::where('created_at', '>=', $from)->selectRaw($select)->groupBy($group)->get() as $row) {
            $buckets[$key($row)]['main'] = (int) $row->c;
        }
        foreach ($submissions()->where('created_at', '>=', $from)->selectRaw('organization_id, '.$select)->groupBy(array_merge(['organization_id'], $group))->get() as $row) {
            $buckets[$key($row)]['org-'.$row->organization_id] = (int) $row->c;
        }

        return $buckets;
    }

    /**
     * Sabhi sources ki latest 10 entries, naam/email/phone ke saath.
     */
    private function recentEntries($organizations, callable $submissions): array
    {
        $main = Participant::latest()->limit(10)->get()->map(fn ($p) => [
            'source' => 'main',
            'source_name' => 'Main Form',
            'name' => $p->full_name,
            'email' => $p->email,
            'phone' => $p->contact,
            'created_at' => $p->created_at,
        ]);

        $byId = $organizations->keyBy('id');
        $orgRows = $submissions()->latest()->limit(10)->get()->map(function ($s) use ($byId) {
            $fields = $byId[$s->organization_id]->fields;
            $text = $fields->where('type', 'text');
            $nameField = $text->first(fn ($f) => in_array($f->name, ['full_name', 'name', 'participant_name']))
                ?? $text->first(fn ($f) => str_contains($f->name, 'name') && ! str_contains($f->name, 'company'))
                ?? $text->first();
            $get = fn ($field) => $field ? ($s->data[$field->name] ?? null) : null;

            return [
                'source' => 'org-'.$s->organization_id,
                'source_name' => $byId[$s->organization_id]->name,
                'name' => $get($nameField),
                'email' => $get($fields->firstWhere('type', 'email')),
                'phone' => $get($fields->firstWhere('type', 'tel')),
                'created_at' => $s->created_at,
            ];
        });

        return $main->concat($orgRows)->sortByDesc('created_at')->take(10)->values()->all();
    }
}
