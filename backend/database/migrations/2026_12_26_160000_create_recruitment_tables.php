<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // « jobs » est déjà la file d'attente de Laravel : les postes s'appellent job_openings
        Schema::create('job_openings', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 80)->unique();
            $table->string('title', 160);
            $table->string('trade', 80)->nullable();
            $table->string('place', 120);
            $table->string('contract', 120);
            $table->text('missions')->nullable();
            $table->text('profile')->nullable();
            $table->date('deadline')->nullable();
            $table->boolean('open')->default(true);
            $table->timestamps();
        });

        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_opening_id')->nullable()->constrained()->nullOnDelete(); // vide : candidature spontanée
            $table->string('status', 20)->default('nouvelle')->index();
            $table->string('locale', 2)->default('fr');
            $table->string('name', 120);
            $table->string('phone', 40);
            $table->string('phone_key', 8)->index(); // 8 derniers chiffres : retrouve une personne, avec ou sans indicatif
            $table->string('email', 160)->nullable();
            $table->string('city', 120)->nullable();
            $table->string('experience', 60)->nullable();
            $table->string('languages')->nullable();
            $table->string('availability')->nullable();
            $table->string('licence')->nullable();
            $table->text('message')->nullable();
            $table->string('cv_path')->nullable();
            $table->string('cv_name')->nullable();
            $table->string('page')->nullable();
            $table->string('source', 20)->default('direct');
            $table->json('utm')->nullable();
            $table->dateTime('consented_at')->nullable(); // vide : saisie par l'équipe
            $table->dateTime('last_contact_at')->index();
            $table->timestamps();
        });

        Schema::create('application_comments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('author', 120);
            $table->text('text');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('application_comments');
        Schema::dropIfExists('applications');
        Schema::dropIfExists('job_openings');
    }
};
