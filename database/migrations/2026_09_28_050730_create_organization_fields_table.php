<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organization_fields', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('label');
            $table->string('name'); // submission data me key
            $table->string('type', 30)->default('text');
            $table->string('placeholder')->nullable();
            $table->json('options')->nullable(); // select / radio / checkbox ke options
            $table->boolean('is_required')->default(false);
            $table->unsignedInteger('min_length')->nullable();
            $table->unsignedInteger('max_length')->nullable();
            $table->string('width', 10)->default('half'); // half | full
            $table->string('show_if_field')->nullable(); // conditional: kis field par depend
            $table->string('show_if_value')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['organization_id', 'name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('organization_fields');
    }
};
