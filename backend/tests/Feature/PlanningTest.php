<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\PlanningEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class PlanningTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/v1/admin/planning';

    protected function setUp(): void
    {
        parent::setUp();
        $this->actingAs(User::factory()->role(Role::Gestionnaire)->create(['name' => 'Rose']));
    }

    private function dates(string $start, string $end, array $more = []): array
    {
        return ['kind' => 'logements', 'product' => 'villa-olympe', 'unit' => 1, 'type' => 'reservation', 'start' => $start, 'end' => $end, 'name' => 'Awa Dossou', ...$more];
    }

    #[Test]
    public function prendre_deplacer_et_liberer_des_dates(): void
    {
        $id = $this->postJson(self::URL, $this->dates('2027-01-04', '2027-01-08', ['phone' => '+229 01 00 00 00 00', 'reference' => 'HM-2027-0001']))
            ->assertCreated()->assertJsonPath('data.by', 'Rose')->json('data.id');

        $page = $this->getJson(self::URL.'?from=2027-01-01&to=2027-01-31')->assertOk()->assertJsonCount(1, 'data')->assertJsonCount(21, 'products');
        $this->assertSame(['Villa Olympe', 1], [$page->json('products.1.name'), $page->json('products.1.units')]);
        $this->getJson(self::URL.'?from=2027-02-01&to=2027-02-28')->assertJsonCount(0, 'data');

        $this->putJson(self::URL."/{$id}", $this->dates('2027-01-05', '2027-01-09', ['product' => 'attique-littoral']))->assertOk()->assertJsonPath('data.start', '2027-01-05');
        $log = AuditLog::latest('id')->first();
        $this->assertSame(['Attique Littoral', 'Réservation Awa Dossou, du 04/01/2027 au 08/01/2027, Villa Olympe', 'Réservation Awa Dossou, du 05/01/2027 au 09/01/2027'], [$log->object, $log->before, $log->after]);

        $this->deleteJson(self::URL."/{$id}")->assertOk();
        $this->assertSame(0, PlanningEntry::count());
    }

    #[Test]
    public function un_logement_n_est_jamais_pris_deux_fois(): void
    {
        $this->postJson(self::URL, $this->dates('2027-01-04', '2027-01-08'))->assertCreated();
        $this->postJson(self::URL, $this->dates('2027-01-07', '2027-01-10'))->assertUnprocessable()
            ->assertJsonPath('message', 'Dates déjà prises pour Villa Olympe : Réservation Awa Dossou, du 04/01/2027 au 08/01/2027.');
        $this->postJson(self::URL, $this->dates('2027-01-05', '2027-01-06', ['type' => 'indisponible']))->assertUnprocessable();
        // Arrivée le jour du départ, ou autre logement : possible
        $second = $this->postJson(self::URL, $this->dates('2027-01-08', '2027-01-10'))->assertCreated()->json('data.id');
        $this->postJson(self::URL, $this->dates('2027-01-05', '2027-01-06', ['product' => 'villa-les-oliviers']))->assertCreated();
        // Déplacer sur des dates prises : refusé ; garder ses propres dates : accepté
        $this->putJson(self::URL."/{$second}", $this->dates('2027-01-06', '2027-01-09'))->assertUnprocessable();
        $this->putJson(self::URL."/{$second}", $this->dates('2027-01-08', '2027-01-11'))->assertOk();
    }

    #[Test]
    public function un_vehicule_est_pris_jusqu_au_soir_et_peut_avoir_plusieurs_exemplaires(): void
    {
        $rav4 = ['kind' => 'vehicules', 'product' => 'toyota-rav4'];
        $this->postJson(self::URL, $this->dates('2027-01-04', '2027-01-04', $rav4))->assertCreated();
        $this->postJson(self::URL, $this->dates('2027-01-04', '2027-01-06', $rav4))->assertUnprocessable();
        $this->postJson(self::URL, $this->dates('2027-01-04', '2027-01-06', [...$rav4, 'unit' => 2]))->assertCreated();
        $this->postJson(self::URL, $this->dates('2027-01-05', '2027-01-06', $rav4))->assertCreated();
    }

    #[Test]
    public function une_saisie_incomplete_est_refusee(): void
    {
        $this->postJson(self::URL, $this->dates('2027-01-04', '2027-01-04'))->assertUnprocessable()->assertJsonPath('message', 'Le départ doit être après l\'arrivée.');
        $this->postJson(self::URL, $this->dates('2027-01-04', '2027-01-05', ['product' => 'inconnu']))->assertUnprocessable();
        $this->postJson(self::URL, $this->dates('2027-01-04', '2027-01-05', ['type' => 'autre']))->assertUnprocessable();
        $this->postJson(self::URL, $this->dates('', '2027-01-05'))->assertUnprocessable()->assertJsonPath('message', 'Choisissez la première date.');
        $this->assertSame(0, PlanningEntry::count());
    }
}
