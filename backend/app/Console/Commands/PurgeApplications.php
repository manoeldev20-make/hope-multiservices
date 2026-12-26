<?php

namespace App\Console\Commands;

use App\Models\Application;
use App\Models\AuditLog;
use Illuminate\Console\Command;

/** Chaque nuit : supprime les candidatures 12 mois après le dernier contact, CV compris (BE-25). */
class PurgeApplications extends Command
{
    protected $signature = 'hope:purge-applications';

    protected $description = 'Supprime les candidatures arrivées à la fin de leur durée de conservation';

    public function handle(): int
    {
        $count = 0;
        Application::where('last_contact_at', '<', now()->subDays(config('hope.application_days')))
            ->lazyById()
            ->each(function (Application $application) use (&$count) {
                $application->delete(); // une par une : le CV est supprimé avec la fiche
                $count++;
            });

        if ($count) {
            AuditLog::record('Candidatures supprimées automatiquement', "{$count} après 12 mois sans contact");
        }

        $this->info("Candidatures supprimées : {$count}");

        return self::SUCCESS;
    }
}
