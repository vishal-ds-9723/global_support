<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class NewPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $permissions = [
            'dashboard.cards.organizations',
            'dashboard.cards.users',
            'dashboard.cards.participants',
            'dashboard.cards.reports',
            'dashboard.cards.documents',
            'sidebar.dashboard',
            'sidebar.organizations',
            'sidebar.participants',
            'sidebar.documents',
            'sidebar.users',
            'sidebar.reports',
            'organizations.details.view',
            'organizations.forms.view',
            'organizations.locations.view',
            'organizations.users.view'
        ];

        foreach ($permissions as $p) {
            \Spatie\Permission\Models\Permission::firstOrCreate(['name' => $p]);
        }

        $superAdmin = \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'super-admin']);
        $superAdmin->givePermissionTo(\Spatie\Permission\Models\Permission::all());
    }
}
