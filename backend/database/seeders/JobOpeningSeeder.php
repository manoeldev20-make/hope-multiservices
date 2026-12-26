<?php

namespace Database\Seeders;

use App\Models\JobOpening;
use Illuminate\Database\Seeder;

/** Les cinq postes affichés sur le site (app/content/careers.js). Relançable : un poste déjà présent n'est pas modifié. */
class JobOpeningSeeder extends Seeder
{
    public function run(): void
    {
        $jobs = [
            ['menage', 'Agent(e) d\'entretien / ménage', 'Entretien', 'Cotonou & Calavi', 'Prestation ou CDD · Temps partiel possible', 'Assurer la propreté des résidences et des bureaux partenaires, dans le respect des protocoles d\'hygiène.'],
            ['domicile', 'Aide à domicile / garde d\'enfants', 'Aide à domicile', 'Cotonou', 'Prestation ou CDD · Temps partiel possible', 'Accompagner les familles au quotidien : prise en charge bienveillante des enfants et tenue de la maison.'],
            ['cuisine', 'Cuisinier(ère) à domicile', 'Cuisine', 'Cotonou & Ouidah', 'Prestation', 'Préparer des repas savoureux et équilibrés (cuisine locale et internationale) pour des résidences et des événements.'],
            ['concierge', 'Concierge / assistant(e) de conciergerie', 'Conciergerie', 'Cotonou (Haie Vive)', 'CDD', 'Accueil, coordination des prestataires, réservations et assistance aux résidents.'],
            ['chauffeur', 'Chauffeur', 'Chauffeur', 'Cotonou & littoral', 'Prestation ou CDD', 'Conduite sûre de véhicules de standing, transferts aéroport, bonne connaissance du réseau routier et discrétion.'],
        ];

        foreach ($jobs as [$slug, $title, $trade, $place, $contract, $missions]) {
            JobOpening::firstOrCreate(['slug' => $slug], compact('title', 'trade', 'place', 'contract', 'missions'));
        }
    }
}
