<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            // Client ka apna domain (e.g. register.abc.com). Is domain par sirf is organization ka form + admin panel chalta hai
            $table->string('custom_domain')->nullable()->unique()->after('slug');
            $table->timestamp('domain_verified_at')->nullable()->after('custom_domain');
        });
    }

    public function down(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->dropColumn(['custom_domain', 'domain_verified_at']);
        });
    }
};
