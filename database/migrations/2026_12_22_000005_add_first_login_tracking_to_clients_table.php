<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            $table->timestamp('first_login_email_sent_at')->nullable()->after('is_active');
            $table->timestamp('first_logged_in_at')->nullable()->after('first_login_email_sent_at');
        });
    }

    public function down(): void
    {
        Schema::table('clients', function (Blueprint $table) {
            $table->dropColumn(['first_login_email_sent_at', 'first_logged_in_at']);
        });
    }
};
