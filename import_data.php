<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$sql = file_get_contents('u450470254_occupational (1).sql');

// Disable foreign key checks
DB::statement('SET FOREIGN_KEY_CHECKS=0;');

// Clear existing tables
DB::table('participants')->truncate();
DB::table('companies')->truncate();

// Find all INSERT INTO `companies` blocks
preg_match_all("/INSERT INTO `companies`.*?;/s", $sql, $companiesMatches);
$companiesImported = 0;
foreach ($companiesMatches[0] as $match) {
    DB::unprepared($match);
    $companiesImported++;
}

// Find all INSERT INTO `participants` blocks
preg_match_all("/INSERT INTO `participants`.*?;/s", $sql, $participantsMatches);
$participantsImported = 0;
foreach ($participantsMatches[0] as $match) {
    DB::unprepared($match);
    $participantsImported++;
}

// Enable foreign key checks
DB::statement('SET FOREIGN_KEY_CHECKS=1;');

echo "Successfully imported $companiesImported blocks of companies and $participantsImported blocks of participants.\n";
