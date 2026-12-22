<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            $table->string('content_type')->default('document')->after('category'); // 'document', 'video', 'both'
            $table->string('file_path')->nullable()->change();
            $table->string('file_name')->nullable()->change();
            $table->string('video_path')->nullable()->after('file_type');
            $table->string('video_name')->nullable()->after('video_path');
            $table->string('video_size')->nullable()->after('video_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            $table->dropColumn(['content_type', 'video_path', 'video_name', 'video_size']);
        });
    }
};
