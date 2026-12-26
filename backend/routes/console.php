<?php

use Illuminate\Support\Facades\Schedule;

/*
 | Tâches automatiques (cahier des charges §8), à l'heure du Bénin.
 | Sur le serveur : une tâche cron lance « php artisan schedule:run » chaque minute.
 */
Schedule::timezone('Africa/Porto-Novo')->group(function () {
    Schedule::command('hope:purge-applications')->dailyAt('02:30');
});
