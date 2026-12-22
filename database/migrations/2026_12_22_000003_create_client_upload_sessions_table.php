<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('client_upload_sessions', function (Blueprint $table) {
            $table->id();
            $table->uuid('upload_id')->unique();
            $table->foreignId('client_id')->constrained()->cascadeOnDelete();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('month', 7);
            $table->string('title');
            $table->string('category', 80)->default('General');
            $table->text('notes')->nullable();
            $table->string('file_name');
            $table->unsignedBigInteger('file_size_bytes');
            $table->string('file_type', 20);
            $table->unsignedInteger('chunk_size');
            $table->unsignedInteger('total_chunks');
            $table->string('status', 20)->default('uploading')->index(); // uploading, assembling, completed, cancelled
            $table->foreignId('client_document_id')->nullable()->constrained('client_documents')->nullOnDelete();
            $table->timestamp('expires_at')->index();
            $table->timestamps();
        });

        Schema::table('client_documents', function (Blueprint $table) {
            $table->uuid('upload_id')->nullable()->unique()->after('uploaded_by');
        });
    }

    public function down(): void
    {
        Schema::table('client_documents', function (Blueprint $table) {
            $table->dropUnique(['upload_id']);
            $table->dropColumn('upload_id');
        });

        Schema::dropIfExists('client_upload_sessions');
    }
};
