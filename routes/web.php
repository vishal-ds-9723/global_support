<?php

use Illuminate\Support\Facades\Route;

Route::get('/deploy-migrate', function () {
    Artisan::call('migrate:fresh', ['--seed' => true]);
    return 'Database migrated and seeded successfully!';
});

Route::get('/test-email', function () {
    try {
        $participant = \App\Models\Participant::first();
        if (!$participant) {
            return "No participant found in database to send email to. Please register one first.";
        }
        \Illuminate\Support\Facades\Mail::to($participant->email)->send(new \App\Mail\RegistrationSuccessful($participant));
        return "Email sent successfully to {$participant->email}!";
    } catch (\Exception $e) {
        return "Email failed with error: " . $e->getMessage();
    }
});

// SPA. Client ke custom domain par us organization ki jaankari bhi (frontend usi ka form + admin panel dikhata hai)
Route::get('/{any}', function () {
    $tenant = \App\Models\Organization::tenant();

    return view('welcome', [
        'tenant' => $tenant?->only(['id', 'name', 'slug', 'logo_url', 'theme_color']),
    ]);
})->where('any', '.*');
