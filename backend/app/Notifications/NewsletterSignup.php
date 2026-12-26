<?php

namespace App\Notifications;

use App\Models\NewsletterSubscriber;
use App\Notifications\Concerns\PlainText;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Une personne veut recevoir les offres (page « À propos »). */
class NewsletterSignup extends Notification implements ShouldQueue
{
    use PlainText, Queueable;

    public function __construct(public NewsletterSubscriber $subscriber) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Nouvelle inscription aux offres')
            ->greeting('Nouvelle inscription aux offres')
            ->line("Prénom : {$this->plain($this->subscriber->name)}")
            ->line("E-mail : {$this->subscriber->email}")
            ->replyTo($this->subscriber->email)
            ->salutation('Hope Multiservices');
    }
}
