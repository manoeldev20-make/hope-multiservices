<?php

namespace App\Actions;

use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Notifications\ApplicationReceived;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

/**
 * Enregistre une candidature du site, range son CV, puis prévient le responsable RH.
 * Une personne qui postule deux fois au même poste garde une seule fiche, mise à jour (BE-24).
 */
class RegisterApplication
{
    public function __invoke(array $attributes, ?UploadedFile $cv): Application
    {
        if ($cv) {
            $attributes['cv_path'] = $cv->storeAs('cv', Str::uuid().'.'.$cv->extension(), Application::DISK);
            $attributes['cv_name'] = Str::limit(preg_replace('/[\/\\\\%\x00-\x1F]/', '-', $cv->getClientOriginalName()), 120, '');
        }

        $application = DB::transaction(function () use ($attributes) {
            $twin = Application::twin($attributes['job_opening_id'], $attributes['phone']);

            if (! $twin) {
                return Application::create([...$attributes, 'status' => ApplicationStatus::Nouvelle]);
            }

            if (isset($attributes['cv_path'])) {
                $twin->deleteCv();
            }

            // Un champ laissé vide n'efface pas ce que la personne avait déjà donné
            $twin->update(array_filter($attributes, fn ($value) => $value !== null));
            $twin->comments()->create(['author' => 'Site', 'text' => 'A de nouveau postulé à ce poste : fiche mise à jour.']);

            return $twin;
        });

        // Une panne d'e-mail ne doit jamais faire perdre la candidature : l'erreur est seulement journalisée
        if ($emails = config('hope.job_alert_emails')) {
            rescue(fn () => Notification::route('mail', $emails)->notify(new ApplicationReceived($application)));
        }

        return $application;
    }
}
