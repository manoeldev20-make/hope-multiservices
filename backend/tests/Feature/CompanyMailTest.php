<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\JobOpening;
use App\Models\NewsletterSubscriber;
use App\Models\ServiceRequest;
use App\Notifications\ApplicationReceived;
use App\Notifications\NewsletterSignup;
use App\Notifications\ServiceRequestReceived;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

/** Tous les envois des formulaires du site arrivent dans la boîte mail de l'entreprise. */
class CompanyMailTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Notification::fake();
        config(['hope.alert_emails' => ['entreprise@example.com'], 'hope.job_alert_emails' => ['entreprise@example.com']]);
    }

    private function envoyeeALEntreprise(string $notification): void
    {
        Notification::assertSentOnDemand($notification, fn ($mail, array $channels, AnonymousNotifiable $to) => $to->routes['mail'] === ['entreprise@example.com']);
    }

    #[Test]
    public function une_demande_arrive_avec_toutes_ses_reponses(): void
    {
        $this->postJson('/v1/requests', [
            'type' => 'devis-care-clean', 'locale' => 'fr', 'consent' => true,
            'contact' => ['name' => 'Awa Test', 'phone' => '+229 01 97 00 00 00', 'email' => 'awa@example.com'],
            'answers' => [['key' => 'message', 'label' => 'Message', 'value' => 'Voir [mon lien](https://piege.example)']],
        ])->assertCreated();

        $this->envoyeeALEntreprise(ServiceRequestReceived::class);
        $mail = (new ServiceRequestReceived(ServiceRequest::sole()))->toMail(new AnonymousNotifiable);
        $texte = implode("\n", $mail->introLines);
        $this->assertStringContainsString('E-mail : awa@example.com', $texte);
        $this->assertStringContainsString('Message : Voir', $texte);
        $this->assertStringNotContainsString('](https', $texte);
        $this->assertSame('awa@example.com', $mail->replyTo[0][0]);
    }

    #[Test]
    public function une_candidature_arrive_avec_son_cv(): void
    {
        JobOpening::factory()->create(['slug' => 'menage']);
        $this->post('/v1/applications', [
            'job' => 'menage', 'locale' => 'fr', 'name' => 'Awa Test', 'phone' => '+229 01 97 00 00 01', 'consent' => '1',
            'cv' => UploadedFile::fake()->create('CV Awa.pdf', 40, 'application/pdf'),
        ], ['Accept' => 'application/json'])->assertCreated();

        $this->envoyeeALEntreprise(ApplicationReceived::class);
        $mail = (new ApplicationReceived(Application::sole()))->toMail(new AnonymousNotifiable);
        $this->assertCount(1, [...$mail->attachments, ...$mail->rawAttachments]);
    }

    #[Test]
    public function une_inscription_aux_offres_est_enregistree_une_seule_fois(): void
    {
        $inscription = ['name' => 'Awa', 'email' => 'Awa@example.com', 'locale' => 'fr'];
        $this->postJson('/v1/newsletter', $inscription)->assertCreated();
        $this->postJson('/v1/newsletter', $inscription)->assertCreated();
        $this->postJson('/v1/newsletter', [...$inscription, 'email' => 'robot@example.com', 'website' => 'spam'])->assertCreated();
        $this->postJson('/v1/newsletter', [...$inscription, 'email' => 'awa'])->assertUnprocessable();

        $this->assertSame('awa@example.com', NewsletterSubscriber::sole()->email);
        Notification::assertSentOnDemandTimes(NewsletterSignup::class, 1);
        $this->envoyeeALEntreprise(NewsletterSignup::class);
    }
}
