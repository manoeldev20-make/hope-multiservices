<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/** Données de départ du site. Aucun compte : le premier administrateur se crée avec « php artisan hope:admin ». */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([JobOpeningSeeder::class, TourismEventSeeder::class]);
    }
}
