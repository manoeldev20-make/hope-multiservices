<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Textes, listes et photos modifiés par l'équipe. Sans ligne : le site garde sa valeur de départ.
        Schema::create('site_contents', function (Blueprint $table) {
            $table->id();
            $table->string('key', 190)->unique(); // « source:chemin », voir database/contenus/pages
            $table->json('value');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('tourism_events', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 80)->unique();
            $table->boolean('visible')->default(true);
            $table->boolean('featured')->default(false); // peut passer « à la une » de la page Tourisme
            $table->date('starts_on')->nullable(); // vide : dates à annoncer
            $table->date('ends_on')->nullable();
            $table->unsignedTinyInteger('month'); // place dans l'agenda tant que les dates sont inconnues
            $table->json('data'); // textes FR et EN, photos, temps forts, programme
            $table->timestamps();
        });

        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('name', 60)->unique();
            $table->string('original_name', 160);
            $table->unsignedInteger('width');
            $table->unsignedInteger('height');
            $table->unsignedInteger('size');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media');
        Schema::dropIfExists('tourism_events');
        Schema::dropIfExists('site_contents');
    }
};
