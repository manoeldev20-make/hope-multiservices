<?php

namespace App\Notifications;

use App\Models\ServiceRequest;
use App\Notifications\Concerns\PlainText;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Demande d'un formulaire du site, envoyée à la boîte mail de l'entreprise avec toutes les réponses.
 * « Répondre » écrit au client. Une demande Signature reste confidentielle : son contenu se lit
 * seulement dans le tableau de bord.
 */
class ServiceRequestReceived extends Notification implements ShouldQueue
{
    use PlainText, Queueable;

    public function __construct(public ServiceRequest $serviceRequest) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $request = $this->serviceRequest;
        $mail = (new MailMessage)
            ->subject("Nouvelle demande {$request->reference} · {$request->type->label()}")
            ->greeting('Nouvelle demande')
            ->line("Référence : {$request->reference}")
            ->line("Service : {$request->brand->label()}");

        if ($request->isConfidential()) {
            $mail->line('Demande confidentielle : seules les personnes autorisées peuvent la lire dans le tableau de bord.');
        } else {
            $contact = ['Nom' => $request->name, 'Téléphone' => $request->phone, 'E-mail' => $request->email, 'Société' => $request->company];

            foreach (array_filter($contact) as $label => $value) {
                $mail->line("{$label} : {$this->plain($value)}");
            }
            foreach ($request->answers ?? [] as $answer) {
                $mail->line("{$this->plain($answer['label'])} : {$this->plain($answer['value'])}");
            }
            if ($request->email) {
                $mail->replyTo($request->email, $this->plain($request->name));
            }
        }

        return $mail
            ->action('Ouvrir la demande', rtrim(config('hope.admin_url'), '/')."/demandes/{$request->id}")
            ->salutation('Hope Multiservices');
    }
}
