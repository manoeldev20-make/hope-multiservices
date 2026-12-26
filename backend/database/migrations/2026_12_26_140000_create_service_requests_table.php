<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Demandes envoyées par les formulaires du site
        Schema::create('service_requests', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 20)->nullable()->unique();
            $table->string('type', 40)->index();
            $table->string('brand', 40)->index();
            $table->string('status', 20)->default('nouvelle')->index();
            $table->string('locale', 2)->default('fr');
            $table->string('name', 120);
            $table->string('phone', 40);
            $table->string('email', 160)->nullable();
            $table->string('company', 160)->nullable();
            $table->json('answers');
            $table->string('page')->nullable();
            $table->string('source', 20)->default('direct');
            $table->json('utm')->nullable();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('consented_at');
            $table->timestamps();
            $table->index('created_at');
        });

        // Historique et notes internes d'une demande
        Schema::create('service_request_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('service_request_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('author', 120);
            $table->string('kind', 12); // historique | note
            $table->text('text');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_request_entries');
        Schema::dropIfExists('service_requests');
    }
};
