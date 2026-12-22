<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            // Connected admin ke dashboard par kaunse cards/charts dikhne hain. null = default layout
            $table->json('dashboard_config')->nullable()->after('table_columns');
        });
    }

    public function down(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->dropColumn('dashboard_config');
        });
    }
};
