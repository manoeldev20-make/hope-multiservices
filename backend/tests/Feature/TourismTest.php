<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\TourismEvent;
use App\Models\User;
use Database\Seeders\TourismEventSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class TourismTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(TourismEventSeeder::class);
        $this->actingAs(User::factory()->role(Role::Responsable)->create());
    }

    private function evenement(array $changes = []): array
    {
        return array_replace([
            'name' => ['fr' => 'Fête du port', 'en' => 'Harbour festival'], 'place' => ['fr' => 'Cotonou', 'en' => ''], 'period' => ['fr' => '12 et 13 juin 2027', 'en' => null],
            'text' => ['fr' => 'Deux jours de fête au bord de l\'eau.', 'en' => ''], 'visible' => true, 'featured' => true, 'month' => 6, 'start' => '2027-06-12', 'end' => '2027-06-13',
            'lead' => 30, 'source' => 'https://exemple.bj', 'image' => 'media/port.webp#50,40', 'icon' => 'Waves', 'ambiance' => 'ocean',
            'hero' => ['title' => ['fr' => 'Venez fêter le port.', 'en' => ''], 'countdown' => true],
            'highlights' => ['items' => [['icon' => 'Music', 'image' => null, 'title' => ['fr' => 'Concert', 'en' => 'Concert'], 'text' => ['fr' => 'Sur le quai.', 'en' => 'On the quay.']]]],
            'program' => ['days' => [['date' => '2027-06-12', 'items' => [['time' => '18 h', 'title' => ['fr' => 'Ouverture', 'en' => 'Opening']]]]]],
            'gallery' => ['site:ganvie'],
        ], $changes);
    }

    private function publies(): array
    {
        return $this->getJson('/v1/content')->assertOk()->json('values')['tourisme:events'];
    }

    #[Test]
    public function les_evenements_de_depart_gardent_leur_contenu(): void
    {
        $file = json_decode(file_get_contents(database_path('contenus/evenements.json')), true);
        $published = $this->publies();
        $this->assertCount(count($file), $published);
        foreach ($file as $i => $event) {
            $this->assertEqualsCanonicalizing(array_keys($event), array_keys($published[$i]));
            $this->assertEquals($event, $published[$i]);
        }

        // Relancer les données de départ ne ramène pas un événement supprimé
        TourismEvent::where('slug', 'finab')->delete();
        $this->seed(TourismEventSeeder::class);
        $this->assertFalse(TourismEvent::where('slug', 'finab')->exists());
    }

    #[Test]
    public function un_evenement_de_depart_s_enregistre_tel_quel(): void
    {
        foreach ($this->getJson('/v1/admin/tourism')->assertOk()->json('data') as $event) {
            $before = TourismEvent::find($event['key'])->forSite();
            $this->putJson("/v1/admin/tourism/events/{$event['key']}", $event)->assertOk();
            $this->assertEquals($before, TourismEvent::find($event['key'])->forSite());
        }
    }

    #[Test]
    public function creer_modifier_masquer_supprimer(): void
    {
        $key = $this->postJson('/v1/admin/tourism/events', $this->evenement())->assertCreated()->json('data.key');
        $published = collect($this->publies())->firstWhere('name.fr', 'Fête du port');
        $this->assertStringStartsWith('fete-du-port-', $published['id']);
        $this->assertSame(['2027-06-12', '2027-06-13', 6, 'ocean', true], [$published['start'], $published['end'], $published['month'], $published['ambiance'], $published['featured']]);
        $this->assertSame('Ouverture', $published['program']['days'][0]['items'][0]['title']['fr']);

        $this->putJson("/v1/admin/tourism/events/{$key}", $this->evenement(['visible' => false]))->assertOk();
        $this->assertNull(collect($this->publies())->firstWhere('name.fr', 'Fête du port'));

        $this->deleteJson("/v1/admin/tourism/events/{$key}")->assertOk();
        $this->assertFalse(TourismEvent::whereKey($key)->exists());
    }

    #[Test]
    public function erreurs_expliquees(): void
    {
        $cases = [
            [['start' => null, 'end' => null], 'Un événement à la une a besoin d\'une date de début.'],
            [['end' => '2027-06-01'], 'La date de fin doit suivre la date de début.'],
            [['name' => ['fr' => '']], 'Indiquez le nom de l\'événement en français.'],
            [['source' => 'javascript:alert(1)'], 'L\'adresse du site officiel doit commencer par https://.'],
            [['image' => 'https://exemple.com/x.jpg'], 'Photo non reconnue. Envoyez-la de nouveau.'],
            [['program' => ['days' => [['date' => '2027-06-12', 'items' => []]]]], 'Chaque jour du programme a besoin d\'au moins un rendez-vous.'],
        ];
        foreach ($cases as [$changes, $message]) {
            $this->postJson('/v1/admin/tourism/events', $this->evenement($changes))->assertUnprocessable()->assertJsonPath('message', $message);
        }
    }

    #[Test]
    public function un_seul_jour_sans_date_de_fin(): void
    {
        $this->postJson('/v1/admin/tourism/events', $this->evenement(['end' => null]))->assertCreated()->assertJsonPath('data.end', null);
        $this->assertSame('2027-06-12', collect($this->publies())->firstWhere('name.fr', 'Fête du port')['end']);
    }

    #[Test]
    public function affichage_et_ordre_des_sections(): void
    {
        $settings = $this->getJson('/v1/admin/tourism')->assertJsonPath('mode', 'auto')->json();
        $sections = array_reverse($settings['sections']);
        $sections[0]['on'] = false;
        $this->putJson('/v1/admin/tourism', ['mode' => 'summer', 'sections' => $sections])->assertOk()->assertJsonPath('mode', 'summer');
        $values = $this->getJson('/v1/content')->json('values');
        $this->assertSame('summer', $values['tourisme:settings.mode']);
        $this->assertSame(['id' => 'cta', 'on' => false], $values['tourisme:settings.sections'][0]);

        $this->putJson('/v1/admin/tourism', ['mode' => 'inconnu', 'sections' => $sections])->assertUnprocessable();
        TourismEvent::where('slug', 'gaani')->update(['visible' => false]);
        $this->putJson('/v1/admin/tourism', ['mode' => 'gaani', 'sections' => $sections])->assertUnprocessable();
        $this->putJson('/v1/admin/tourism', ['mode' => 'auto', 'sections' => array_slice($sections, 1)])->assertUnprocessable();
    }
}
