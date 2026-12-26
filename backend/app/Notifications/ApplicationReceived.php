<?php

namespace App\Notifications;

use App\Models\Application;
use App\Notifications\Concerns\PlainText;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Attachment;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Candidature du site, envoyée à la boîte mail de l'entreprise avec le CV joint.
 * Le serveur supprime la candidature après 12 mois ; la copie reçue par e-mail est à supprimer à la main.
 */
class ApplicationReceived extends Notification implements ShouldQueue
{
    use PlainText, Queueable;

    public function __construct(public Application $application) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $a = $this->application;
        $job = $a->jobOpening?->title ?? 'Candidature spontanée';
        $mail = (new MailMessage)->subject("Nouvelle candidature · {$job}")->greeting('Nouvelle candidature')->line("Poste : {$job}");

        $details = [
            'Nom' => $a->name, 'Téléphone' => $a->phone, 'E-mail' => $a->email, 'Quartier ou ville' => $a->city,
            'Expérience' => $a->experience, 'Disponibilités' => $a->availability, 'Langues' => $a->languages,
            'Permis' => $a->licence, 'Message' => $a->message,
        ];
        foreach (array_filter($details) as $label => $value) {
            $mail->line("{$label} : {$this->plain($value)}");
        }

        $mail->line($a->cv_path ? 'Le CV est joint à cet e-mail.' : 'Envoyée sans CV.');
        if ($a->cv_path) {
            $mail->attach(Attachment::fromStorageDisk(Application::DISK, $a->cv_path)->as($a->cv_name));
        }
        if ($a->email) {
            $mail->replyTo($a->email, $this->plain($a->name));
        }

        return $mail
            ->action('Ouvrir la candidature', rtrim(config('hope.admin_url'), '/')."/recrutement/{$a->id}")
            ->salutation('Hope Multiservices');
    }
}
