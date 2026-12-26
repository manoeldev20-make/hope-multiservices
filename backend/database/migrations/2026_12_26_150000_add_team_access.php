<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('password')->nullable()->change(); // vide jusqu'à la réponse à l'invitation
            $table->string('role', 20)->default('gestionnaire');
            $table->boolean('active')->default(true);
            $table->text('two_factor_secret')->nullable();
            $table->text('two_factor_recovery_codes')->nullable();
            $table->unsignedBigInteger('two_factor_last_step')->nullable(); // un code ne sert qu'une fois
            $table->timestamp('two_factor_confirmed_at')->nullable();
            $table->timestamp('last_login_at')->nullable();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('author', 120)->index();
            $table->string('action', 120);
            $table->string('object', 160);
            $table->string('before')->nullable();
            $table->string('after')->nullable();
            $table->timestamp('created_at')->nullable()->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'role', 'active', 'two_factor_secret', 'two_factor_recovery_codes',
                'two_factor_last_step', 'two_factor_confirmed_at', 'last_login_at',
            ]);
        });
    }
};
