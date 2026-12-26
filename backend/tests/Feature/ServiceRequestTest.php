<?php

namespace Tests\Feature;

use App\Enums\Brand;
use App\Enums\RequestStatus;
use App\Enums\RequestType;
use App\Models\ServiceRequest;
use App\Notifications\ServiceRequestReceived;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ServiceRequestTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
        config(['hope.alert_emails' => ['equipe@example.com']]);
    }

    private function payload(array $changes = []): array
    {
        return array_replace_recursive([
            'type' => 'hotesses-accueil',
            'locale' => 'fr',
            'contact' => ['name' => 'Awa Test', 'phone' => '+229 01 97 00 00 00', 'email' => 'awa@example.com', 'company' => 'Société Exemple'],
            'answers' => [
                ['key' => 'service', 'label' => 'Prestation', 'value' => 'Hôtesses événementielles'],
                ['key' => 'count', 'label' => 'Nombre de personnes', 'value' => '4'],
            ],
            'page' => '/hotesses-accueil',
            'source' => 'facebook',
            'utm' => ['source' => 'facebook', 'campaign' => 'lancement'],
            'consent' => true,
            'website' => '',
        ], $changes);
    }

    #[Test]
    public function une_demande_est_enregistree_avec_sa_marque_et_sa_source(): void
    {
        $response = $this->postJson('/v1/requests', $this->payload())->assertCreated();

        $request = ServiceRequest::sole();
        $response->assertExactJson(['reference' => $request->reference]);
        $this->assertSame(sprintf('DEM-%05d', $request->id), $request->reference);
        $this->assertSame(RequestType::Welcome, $request->type);
        $this->assertSame(Brand::Welcome, $request->brand);
        $this->assertSame(RequestStatus::Nouvelle, $request->status);
        $this->assertSame('facebook', $request->source->value);
        $this->assertSame('lancement', $request->utm['campaign']);
        $this->assertSame('Hôtesses événementielles', $request->answers[0]['value']);
        $this->assertNotNull($request->consented_at);
        $this->assertSame('Demande reçue', $request->entries()->sole()->text);
    }

    #[Test]
    #[DataProvider('formulaires')]
    public function chaque_formulaire_du_site_est_accepte(string $type, string $brand): void
    {
        $this->postJson('/v1/requests', $this->payload(['type' => $type]))->assertCreated();

        $this->assertSame($brand, ServiceRequest::sole()->brand->value);
    }

    public static function formulaires(): array
    {
        return [
            'Care & Clean' => ['devis-care-clean', 'care-clean'],
            'Conciergerie' => ['conciergerie', 'conciergerie'],
            'Signature' => ['signature', 'signature'],
            'Hope Welcome' => ['hotesses-accueil', 'hotesses-accueil'],
            'Entreprises' => ['entreprise', 'general'],
            'Tourisme' => ['tourisme', 'tourisme'],
            'Contact' => ['contact', 'general'],
        ];
    }

    #[Test]
    public function la_marque_choisie_dans_le_formulaire_de_contact_est_gardee(): void
    {
        $this->postJson('/v1/requests', $this->payload(['type' => 'contact', 'brand' => 'conciergerie']))->assertCreated();

        $this->assertSame(Brand::Conciergerie, ServiceRequest::sole()->brand);
    }

    #[Test]
    public function une_demande_signature_envoyee_depuis_contact_reste_confidentielle(): void
    {
        $this->postJson('/v1/requests', $this->payload(['type' => 'contact', 'brand' => 'signature']))->assertCreated();

        $request = ServiceRequest::sole();
        $this->assertSame(RequestType::Signature, $request->type);
        $this->assertTrue($request->isConfidential());
    }

    #[Test]
    public function l_equipe_est_prevenue_sans_le_detail_d_une_demande_confidentielle(): void
    {
        $this->postJson('/v1/requests', $this->payload())->assertCreated();
        $this->postJson('/v1/requests', $this->payload(['type' => 'signature']))->assertCreated();

        Notification::assertSentOnDemandTimes(ServiceRequestReceived::class, 2);

        $texte = fn (ServiceRequest $r) => implode(' ', (new ServiceRequestReceived($r))->toMail(new AnonymousNotifiable)->introLines);
        [$normale, $confidentielle] = ServiceRequest::orderBy('id')->get();
        $this->assertStringContainsString('Awa Test', $texte($normale));
        $this->assertStringNotContainsString('Awa Test', $texte($confidentielle));
    }

    #[Test]
    #[DataProvider('demandes_incompletes')]
    public function une_demande_incomplete_est_refusee(array $changes, string $field): void
    {
        $this->postJson('/v1/requests', $this->payload($changes))
            ->assertUnprocessable()
            ->assertJsonPath('code', 'validation')
            ->assertJsonStructure(['message', 'fields' => [$field]]);

        $this->assertDatabaseCount('service_requests', 0);
    }

    public static function demandes_incompletes(): array
    {
        return [
            'type inconnu' => [['type' => 'inconnu'], 'type'],
            'sans nom' => [['contact' => ['name' => '']], 'contact.name'],
            'numéro trop court' => [['contact' => ['phone' => '12 34']], 'contact.phone'],
            'e-mail faux' => [['contact' => ['email' => 'awa']], 'contact.email'],
            'sans consentement' => [['consent' => false], 'consent'],
            'source réservée à l\'équipe' => [['source' => 'equipe'], 'source'],
        ];
    }

    #[Test]
    public function un_robot_est_ignore_sans_le_savoir(): void
    {
        $this->postJson('/v1/requests', $this->payload(['website' => 'http://spam.example']))->assertCreated();

        $this->assertDatabaseCount('service_requests', 0);
        Notification::assertNothingSent();
    }

    #[Test]
    public function trop_d_envois_a_la_suite_sont_bloques(): void
    {
        foreach (range(1, 10) as $i) {
            $this->postJson('/v1/requests', $this->payload())->assertCreated();
        }

        $this->postJson('/v1/requests', $this->payload())->assertTooManyRequests()->assertJsonPath('code', 'too_many');
        $this->assertDatabaseCount('service_requests', 10);
    }

    #[Test]
    public function seuls_le_site_et_le_tableau_de_bord_peuvent_appeler_l_api(): void
    {
        $this->postJson('/v1/requests', $this->payload(), ['Origin' => 'http://localhost:5173'])
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');

        $this->postJson('/v1/requests', $this->payload(), ['Origin' => 'https://autre-site.example'])
            ->assertHeaderMissing('Access-Control-Allow-Origin');
    }
}
