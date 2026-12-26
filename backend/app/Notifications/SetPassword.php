<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Lien pour choisir son mot de passe : invitation d'un nouveau membre, ou mot de passe oublié. */
class SetPassword extends Notification
{
    public function __construct(public string $token, public bool $invitation) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        // Après le # : le jeton n'est ni envoyé au serveur du site, ni gardé dans ses journaux
        $url = rtrim(config('hope.admin_url'), '/').'/mot-de-passe#'.http_build_query([
            'email' => $notifiable->email,
            'jeton' => $this->token,
        ]);

        $mail = (new MailMessage)->greeting("Bonjour {$notifiable->name},")->salutation('Hope Multiservices');

        return $this->invitation
            ? $mail->subject('Votre accès au tableau de bord Hope Multiservices')
                ->line('Un compte vient d\'être créé pour vous sur le tableau de bord Hope Multiservices.')
                ->line('Installez d\'abord une application d\'authentification sur votre téléphone, par exemple Google Authenticator : elle vous sera demandée à la première connexion.')
                ->action('Choisir mon mot de passe', $url)
                ->line('Ce lien est valable 3 jours.')
            : $mail->subject('Changer votre mot de passe')
                ->line('Vous avez demandé à changer votre mot de passe du tableau de bord.')
                ->action('Choisir un nouveau mot de passe', $url)
                ->line('Ce lien est valable 1 heure. Si vous n\'avez rien demandé, ignorez ce message.');
    }
}
