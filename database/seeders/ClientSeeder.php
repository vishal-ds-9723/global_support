<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ClientSeeder extends Seeder
{
    /**
     * Seed a sample Client login account for testing the Client Portal.
     */
    public function run(): void
    {
        $email = 'client@gmail.com';
        $companyName = 'Demo Client Industries';

        $user = User::updateOrCreate(
            ['email' => $email],
            [
                'name' => 'Demo Client',
                'password' => Hash::make('12345678'),
            ]
        );

        $user->syncRoles(['Client']);

        Client::updateOrCreate(
            ['user_id' => $user->id],
            [
                'name' => $companyName,
                'folder_slug' => Client::where('user_id', $user->id)->value('folder_slug')
                    ?? Client::buildFolderSlug($companyName),
                'contact_person' => 'Demo Client',
                'email' => $email,
                'phone' => '9876543210',
                'address' => 'GIDC, Vapi, Gujarat',
                'notes' => 'Sample client account for monthly compliance document uploads.',
                'is_active' => true,
            ]
        );
    }
}
