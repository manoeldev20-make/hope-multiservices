<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Informations internes d'un logement ou d'un véhicule du catalogue : jamais envoyées au site
        Schema::create('product_infos', function (Blueprint $table) {
            $table->id();
            $table->string('kind', 12); // logements ou vehicules
            $table->string('product_id', 80); // identifiant dans le catalogue du site
            $table->unsignedTinyInteger('units')->default(1); // exemplaires disponibles : une ligne chacun au planning
            $table->string('plate', 120)->nullable();
            $table->string('partner', 160)->nullable();
            $table->string('note', 2000)->nullable();
            $table->timestamps();
            $table->unique(['kind', 'product_id']);
        });

        Schema::create('planning_entries', function (Blueprint $table) {
            $table->id();
            $table->string('kind', 12);
            $table->string('product_id', 80);
            $table->unsignedTinyInteger('unit')->default(1);
            $table->string('type', 16); // app/Enums/PlanningType
            $table->date('starts_on');
            $table->date('ends_on'); // logement : jour du départ, de nouveau libre ; véhicule : dernier jour, inclus
            $table->string('name', 160)->nullable();
            $table->string('phone', 40)->nullable();
            $table->string('reference', 40)->nullable(); // demande reçue par le site
            $table->string('note', 2000)->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
            $table->index(['kind', 'product_id', 'unit', 'starts_on']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('planning_entries');
        Schema::dropIfExists('product_infos');
    }
};
