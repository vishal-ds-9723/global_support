foreach(\App\Models\Organization::all() as $org) { \Spatie\Permission\Models\Permission::firstOrCreate(['name' => 'organizations.org_'.$org->id.'.view', 'guard_name' => 'web']); }
