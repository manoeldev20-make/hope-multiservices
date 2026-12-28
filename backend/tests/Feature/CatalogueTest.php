<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\PlanningEntry;
use App\Models\ProductInfo;
use App\Models\SiteContent;
use App\Models\User;
use App\Services\SiteCatalogue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

/** Écrans Logements, Véhicules, Tarifs et Pop-up. */
class CatalogueTest extends TestCase
{
    use RefreshDatabase;

    private const VEHICULES = '/v1/admin/lists/vehicules';

    private function connecter(Role $role = Role::Responsable): void
    {
        $this->actingAs(User::factory()->role($role)->create());
    }

    private function depart(string $liste, string $id): array
    {
        return collect(app(SiteCatalogue::class)->list($liste)['value'])->firstWhere('id', $id);
    }

    private function surLeSite(string $cle): array
    {
        return $this->getJson('/v1/content')->json('values')[$cle];
    }

    #[Test]
    public function tout_un_vehicule_se_modifie_et_le_site_suit(): void
    {
        $this->connecter(Role::Gestionnaire);
        $rav4 = $this->depart('vehicules', 'toyota-rav4');
        $this->getJson(self::VEHICULES)->assertOk()->assertJsonCount(10, 'data')->assertJsonPath('data.0.internal.units', 1);

        $this->putJson(self::VEHICULES.'/items/toyota-rav4', [
            ...$rav4,
            'title' => ['fr' => 'Toyota RAV4 hybride', 'en' => 'Toyota RAV4 hybrid'],
            'price' => 60000,
            'driverPrice' => 75000,
            'photos' => [['src' => 'media/abc.webp#40,60', 'alt' => ['fr' => 'Vue avant', 'en' => '']], ['src' => 'site:rav4-coffre', 'alt' => ['fr' => '', 'en' => '']]],
            'image' => 'media/abc.webp#40,60',
            'options' => [['id' => 'child-seat', 'label' => ['fr' => 'Siège enfant', 'en' => 'Child seat'], 'price' => 3000, 'unit' => 'jour']],
            'requirements' => ['fr' => ['Permis', ''], 'en' => []],
            'intrus' => 'x',
            'id' => 'autre',
            'internal' => ['units' => 3, 'plate' => 'BX 1234 RB', 'partner' => 'M. Kossou', 'note' => 'Révision en mars'],
        ])->assertOk()->assertJsonPath('data.0.internal.plate', 'BX 1234 RB');

        $publie = $this->surLeSite('catalogue:vehicules')[0];
        $this->assertSame(['toyota-rav4', 'jour', 60000, 75000, 'media/abc.webp#40,60', true], [$publie['id'], $publie['unit'], $publie['price'], $publie['driverPrice'], $publie['photos'][0]['src'], $publie['page']]);
        $this->assertSame(['child-seat', 3000, 'jour'], [$publie['options'][0]['id'], $publie['options'][0]['price'], $publie['options'][0]['unit']]);
        $this->assertSame(['fr' => ['Permis'], 'en' => null], $publie['requirements']);
        $this->assertArrayNotHasKey('intrus', $publie);
        // Ce qui est interne n'arrive jamais sur le site
        $this->assertStringNotContainsString('BX 1234', $this->getJson('/v1/content')->content());

        $log = AuditLog::sole();
        $this->assertSame(['Véhicule modifié', 'Publié, 50 000 FCFA', 'Publié, 60 000 FCFA, avec chauffeur 75 000 FCFA'], [$log->action, $log->before, $log->after]);
    }

    #[Test]
    public function ajouter_ordonner_masquer_et_supprimer(): void
    {
        $this->connecter();
        $blank = app(SiteCatalogue::class)->list('vehicules')['field']['blank'];
        $neuf = [...$blank, 'title' => ['fr' => 'Kia Sportage', 'en' => ''], 'details' => ['fr' => 'Boîte auto', 'en' => ''], 'image' => 'site:veh-toyota-rav4'];
        $this->postJson(self::VEHICULES, [...$neuf, 'title' => ['fr' => '', 'en' => '']])->assertUnprocessable()->assertJsonPath('message', '« Nom » est vide : ce champ est à remplir.');
        $this->assertSame(0, SiteContent::count());

        $this->postJson(self::VEHICULES, $neuf)->assertCreated()->assertJsonPath('data.10.id', 'kia-sportage')->assertJsonPath('data.10.price', null);
        $ids = array_column($this->postJson(self::VEHICULES, $neuf)->assertCreated()->assertJsonPath('data.11.id', 'kia-sportage-2')->json('data'), 'id');

        $this->putJson(self::VEHICULES.'/order', ['ids' => array_reverse($ids)])->assertOk()->assertJsonPath('data.0.id', 'kia-sportage-2');
        $this->putJson(self::VEHICULES.'/order', ['ids' => array_slice($ids, 1)])->assertUnprocessable();

        $this->patchJson(self::VEHICULES.'/visibility', ['ids' => ['toyota-rav4', 'toyota-hilux'], 'off' => true])->assertOk();
        $this->assertSame(['toyota-hilux', 'toyota-rav4'], array_column(array_filter($this->surLeSite('catalogue:vehicules'), fn (array $v) => $v['id'] !== 'kia-sportage' && $v['id'] !== 'kia-sportage-2' && ($v['off'] ?? false)), 'id'));
        $this->patchJson(self::VEHICULES.'/visibility', ['ids' => ['toyota-rav4'], 'off' => false])->assertOk();
        $this->assertArrayNotHasKey('off', collect($this->surLeSite('catalogue:vehicules'))->firstWhere('id', 'toyota-rav4'));

        PlanningEntry::create(['kind' => 'vehicules', 'product_id' => 'kia-sportage', 'type' => 'reservation', 'starts_on' => today(), 'ends_on' => today()->addDay()]);
        $this->deleteJson(self::VEHICULES.'/items/kia-sportage')->assertUnprocessable();
        $this->deleteJson(self::VEHICULES.'/items/kia-sportage-2')->assertOk()->assertJsonCount(11, 'data');
        $this->assertSame(1, ProductInfo::where('product_id', 'like', 'kia%')->count());
        $this->deleteJson(self::VEHICULES.'/items/inconnu')->assertNotFound();
        $this->getJson('/v1/admin/lists/inconnue')->assertNotFound();
    }

    #[Test]
    public function chaque_role_garde_ses_ecrans(): void
    {
        $this->connecter(Role::Gestionnaire);
        $this->getJson('/v1/admin/lists/logements')->assertOk();
        $this->getJson('/v1/admin/media')->assertOk();
        $this->getJson('/v1/admin/lists/popups')->assertForbidden();
        $this->getJson('/v1/admin/pages/tarifs')->assertForbidden();
        $this->patchJson(self::VEHICULES.'/prices', ['prices' => ['toyota-rav4' => ['price' => 1]]])->assertForbidden();

        $this->connecter(Role::Rh);
        $this->getJson(self::VEHICULES)->assertForbidden();
        $this->getJson('/v1/admin/media')->assertForbidden();
        $this->getJson('/v1/admin/planning?from=2027-01-01&to=2027-02-01')->assertForbidden();
    }

    #[Test]
    public function modifier_plusieurs_prix_d_un_coup(): void
    {
        $this->connecter();
        $this->patchJson(self::VEHICULES.'/prices', ['prices' => ['toyota-rav4' => ['price' => 52000, 'driverPrice' => 65000, 'title' => 'x'], 'toyota-corolla' => ['price' => null], 'toyota-hilux' => ['price' => 60000]]])->assertOk();

        $publies = collect($this->surLeSite('catalogue:vehicules'))->keyBy('id');
        $this->assertSame([52000, 65000, ['fr' => 'Toyota RAV4', 'en' => 'Toyota RAV4'], null], [$publies['toyota-rav4']['price'], $publies['toyota-rav4']['driverPrice'], $publies['toyota-rav4']['title'], $publies['toyota-corolla']['price']]);
        // Le prix du Hilux n'a pas changé : rien au journal
        $this->assertSame(['Toyota RAV4', 'Toyota Corolla'], AuditLog::where('action', 'Prix modifié')->pluck('object')->all());

        $this->patchJson(self::VEHICULES.'/prices', ['prices' => ['toyota-rav4' => ['price' => -5]]])->assertUnprocessable()->assertJsonPath('message', '« Toyota RAV4, Prix par jour » : écrivez un nombre entier.');
        $this->patchJson('/v1/admin/lists/popups/prices', ['prices' => ['x' => ['price' => 5]]])->assertNotFound();
    }

    #[Test]
    public function prix_des_prestations(): void
    {
        $this->connecter();
        $cle = 'tarifs:services.care-menage';
        $envoyer = fn (mixed $prix) => $this->putJson('/v1/admin/pages/tarifs', ['values' => [$cle => $prix]]);
        $envoyer(['price' => 15000, 'unit' => 'heure', 'from' => true, 'text' => ['fr' => '', 'en' => ''], 'intrus' => 1])->assertOk();
        $this->assertEquals(['price' => 15000, 'unit' => 'heure', 'from' => true, 'text' => null], $this->surLeSite($cle));
        $envoyer(['price' => null, 'unit' => null, 'from' => false, 'text' => ['fr' => 'Dès 10 000 FCFA', 'en' => '']])->assertOk();
        $this->assertEquals(['fr' => 'Dès 10 000 FCFA', 'en' => null], $this->surLeSite($cle)['text']);

        $envoyer(['price' => 'cher', 'unit' => 'heure'])->assertUnprocessable();
        $envoyer(['price' => 100, 'unit' => 'siècle'])->assertUnprocessable();
        $envoyer('gratuit')->assertUnprocessable();
        // Les tarifs ont leur écran : ils ne sont pas dans la liste des pages
        $this->assertNotContains('tarifs', array_column($this->getJson('/v1/admin/pages')->json('data'), 'id'));
    }

    #[Test]
    public function un_pop_up_s_active_et_se_desactive(): void
    {
        $this->connecter();
        $popup = $this->depart('popups', 'vodun-days-2027');
        $url = '/v1/admin/lists/popups/items/vodun-days-2027';
        $this->putJson($url, [...$popup, 'off' => true])->assertOk()->assertJsonMissingPath('data.0.internal');
        $this->assertTrue($this->surLeSite('popups:items')[0]['off']);
        $this->putJson($url, [...$popup, 'photos' => []])->assertOk();
        $this->assertArrayNotHasKey('off', $this->surLeSite('popups:items')[0]);

        $this->putJson($url, [...$popup, 'pages' => []])->assertUnprocessable();
        $this->putJson($url, [...$popup, 'photos' => [['src' => null]]])->assertUnprocessable();
        $this->putJson($url, [...$popup, 'url' => 'javascript:alert(1)'])->assertUnprocessable();
    }

    #[Test]
    public function toutes_les_listes_de_depart_sont_acceptees(): void
    {
        $this->connecter(Role::Administrateur);
        foreach (['logements', 'vehicules', 'popups'] as $liste) {
            foreach (app(SiteCatalogue::class)->list($liste)['value'] as $element) {
                $this->putJson("/v1/admin/lists/{$liste}/items/{$element['id']}", $element)->assertOk();
            }
        }
    }
}
