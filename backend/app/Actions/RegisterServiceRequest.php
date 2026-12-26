<?php

namespace App\Actions;

use App\Models\ServiceRequest;
use App\Notifications\ServiceRequestReceived;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

/** Enregistre une demande, lui donne sa référence, puis prévient l'équipe. */
class RegisterServiceRequest
{
    public function __invoke(array $attributes): ServiceRequest
    {
        $request = DB::transaction(function () use ($attributes) {
            $request = ServiceRequest::create($attributes);
            $request->update(['reference' => sprintf('DEM-%05d', $request->id)]);
            $request->addHistory('Demande reçue');

            return $request;
        });

        // Une panne d'e-mail ne doit jamais faire perdre la demande : l'erreur est seulement journalisée
        if ($emails = config('hope.alert_emails')) {
            rescue(fn () => Notification::route('mail', $emails)->notify(new ServiceRequestReceived($request)));
        }

        return $request;
    }
}
