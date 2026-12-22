<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Organization;

$org = Organization::updateOrCreate(
    ['slug' => 'via'],
    [
        'name' => 'VIA - Vapi Industries Association',
        'custom_domain' => null,
        'banner_badge' => 'Invitation',
        'banner_title' => "The New Labour Codes\nKey Provisions | Compliance Requirements | Practical Implementation",
        'banner_subtitle' => "Date: 15th October 2026 (Thursday) | Time: 09:30 AM to 02:00 PM\nVenue: Vapi Industries Association (VIA) Vapi, Gujarat",
        'section_title' => 'Conducted by: Director of Labour, Government of Gujarat',
        'submit_label' => 'Register Now',
        'success_message' => 'Thank you! You have successfully registered for the seminar.',
        'theme_color' => '#1e3a8a',
        'is_active' => true,
    ]
);

// Clear old fields
$org->fields()->delete();

// Create new fields
$fields = [
    [
        'label' => 'Participant Type',
        'name' => 'participant_type',
        'type' => 'radio',
        'options' => ['Company', 'Individual'],
        'is_required' => true,
        'width' => 'full',
    ],
    [
        'label' => 'Company Name',
        'name' => 'company_name',
        'type' => 'text',
        'placeholder' => 'Enter Company Name',
        'is_required' => true,
        'show_if_field' => 'participant_type',
        'show_if_value' => 'Company',
        'width' => 'full',
    ],
    [
        'label' => 'Person Name',
        'name' => 'person_name',
        'type' => 'text',
        'placeholder' => 'Enter full name',
        'is_required' => true,
        'width' => 'full',
    ],
    [
        'label' => 'Email Address',
        'name' => 'email',
        'type' => 'email',
        'placeholder' => 'Enter email address',
        'is_required' => true,
        'width' => 'half',
    ],
    [
        'label' => 'Mobile Number',
        'name' => 'mobile',
        'type' => 'tel',
        'placeholder' => 'Enter mobile number',
        'is_required' => true,
        'width' => 'half',
    ],
    [
        'label' => 'Location (City/Taluka)',
        'name' => 'location',
        'type' => 'select',
        'options' => ['Valsad', 'Vapi', 'Pardi', 'Umbergaon', 'Dharampur', 'Kaprada', 'Other'],
        'is_required' => true,
        'width' => 'half',
    ],
    [
        'label' => 'Designation',
        'name' => 'designation',
        'type' => 'text',
        'placeholder' => 'Enter designation',
        'is_required' => true,
        'show_if_field' => 'participant_type',
        'show_if_value' => 'Company',
        'width' => 'half',
    ],
];

foreach ($fields as $idx => $field) {
    $field['sort_order'] = $idx + 1;
    $org->fields()->create($field);
}

echo "Created organization 'via' and fields successfully.\n";
