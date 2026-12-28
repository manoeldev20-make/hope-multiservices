<?php

namespace Database\Seeders;

use App\Models\TourismEvent;
use Illuminate\Database\Seeder;

/** Événements de départ du site (app/content/tourismEvents.js). Ne fait rien dès qu'un événement existe : un événement supprimé ne revient pas. */
class TourismEventSeeder extends Seeder
{
    public function run(): void
    {
        if (TourismEvent::exists()) {
            return;
        }

        foreach (json_decode(file_get_contents(database_path('contenus/evenements.json')), true, flags: JSON_THROW_ON_ERROR) as $event) {
            TourismEvent::create(['slug' => $event['id'], ...TourismEvent::columns($event)]);
        }
    }
}
