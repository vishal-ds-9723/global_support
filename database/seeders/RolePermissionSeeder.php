<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    /**
     * Saari permissions jo app me use hoti hain.
     */
    public const PERMISSIONS = [
        // Sidebar Navigation
        'sidebar.dashboard',
        'sidebar.participants',
        'sidebar.documents',
        'sidebar.clients',
        'sidebar.client_documents',
        'sidebar.organizations',
        'sidebar.users',

        // Dashboard
        'dashboard.view',
        
        // Users
        'users.view',
        'users.create',
        'users.edit',
        'users.delete',
        
        // Roles & Permissions
        'roles.view',
        'roles.create',
        'roles.edit',
        'roles.delete',
        
        // Participants
        'participants.view',
        'participants.view.all',
        'participants.create',
        'participants.edit',
        'participants.delete',
        
        // Organizations
        'organizations.view',
        'organizations.create',
        'organizations.edit',
        'organizations.delete',
        
        // Companies
        'companies.view',
        'companies.create',
        'companies.edit',
        'companies.delete',
        
        // Documents
        'documents.view',
        'documents.create',
        'documents.edit',
        'documents.delete',
        
        // Settings
        'settings.view',
        'settings.edit',

        // Clients & Client Monthly Documents
        'clients.view',
        'clients.create',
        'clients.edit',
        'clients.delete',
        'client_documents.view',
        'client_documents.upload',
        'client_documents.delete',
    ];

    public function run(): void
    {
        // Reset cached roles and permissions
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // Create Permissions
        foreach (self::PERMISSIONS as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        // 1. Super Admin Role (All Permissions)
        $superAdmin = Role::firstOrCreate(['name' => 'Super Admin', 'guard_name' => 'web']);
        $superAdmin->syncPermissions(Permission::all());

        // 2. Admin Role
        $adminRole = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'web']);
        $adminRole->syncPermissions([
            'sidebar.dashboard', 'sidebar.participants', 'sidebar.documents', 'sidebar.clients', 'sidebar.organizations', 'sidebar.users',
            'dashboard.view',
            'users.view', 'users.create', 'users.edit',
            'participants.view', 'participants.view.all', 'participants.create', 'participants.edit', 'participants.delete',
            'organizations.view', 'organizations.create', 'organizations.edit',
            'companies.view', 'companies.create', 'companies.edit',
            'documents.view', 'documents.create', 'documents.edit', 'documents.delete',
            'clients.view', 'clients.create', 'clients.edit',
            'client_documents.view',
            'settings.view'
        ]);

        // 3. Manager Role
        $managerRole = Role::firstOrCreate(['name' => 'Manager', 'guard_name' => 'web']);
        $managerRole->syncPermissions([
            'sidebar.dashboard', 'sidebar.participants', 'sidebar.documents', 'sidebar.organizations',
            'dashboard.view',
            'participants.view', 'participants.create', 'participants.edit',
            'documents.view', 'documents.create', 'documents.edit',
            'companies.view', 'organizations.view'
        ]);

        // 4. Team Role
        $teamRole = Role::firstOrCreate(['name' => 'Team', 'guard_name' => 'web']);
        $teamRole->syncPermissions([
            'sidebar.dashboard', 'sidebar.participants',
            'dashboard.view',
            'participants.view',
            'documents.view',
        ]);

        // 5. User / Employee Role
        $userRole = Role::firstOrCreate(['name' => 'User', 'guard_name' => 'web']);
        $userRole->syncPermissions([
            'dashboard.view',
            'documents.view',
            'participants.view',
        ]);

        // 6. Client Role (monthly document portal only, cannot delete)
        $clientRole = Role::firstOrCreate(['name' => 'Client', 'guard_name' => 'web']);
        $clientRole->syncPermissions([
            'sidebar.client_documents',
            'client_documents.view',
            'client_documents.upload',
        ]);

        // Assign Super Admin role to specific user
        $admin = User::where('email', 'admin12@gmail.com')->first();
        if ($admin) {
            $admin->assignRole($superAdmin);
        }
    }
}
