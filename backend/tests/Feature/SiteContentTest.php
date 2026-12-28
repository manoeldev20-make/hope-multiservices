<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\Media;
use App\Models\SiteContent;
use App\Models\User;
use App\Services\SiteCatalogue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class SiteContentTest extends TestCase
{
    use RefreshDatabase;

    private const TITRE = 'care-clean:fr.hero.title';

    private function connecter(Role $role = Role::Responsable): void
    {
        $this->actingAs(User::factory()->role($role)->create());
    }

    private function publier(string $page, array $values, array $reset = [])
    {
        return $this->putJson("/v1/admin/pages/{$page}", ['values' => $values, 'reset' => $reset]);
    }

    #[Test]
    public function sans_modification_le_site_garde_ses_textes(): void
    {
        $response = $this->getJson('/v1/content')->assertOk();
        $this->assertSame('{}', json_encode(json_decode($response->content())->values));
        $this->assertNotEmpty($response->json('version'));
    }

    #[Test]
    public function un_texte_publie_arrive_sur_le_site(): void
    {
        $this->connecter();
        $this->publier('care-clean', [self::TITRE => '  Votre maison, impeccable  '])->assertOk()->assertJsonPath('data.saved', [self::TITRE => 'Votre maison, impeccable']);

        $first = $this->getJson('/v1/content')->assertJsonPath('values', [self::TITRE => 'Votre maison, impeccable']);
        // Rien de neuf depuis : le navigateur garde sa copie
        $this->getJson('/v1/content', ['If-None-Match' => $first->headers->get('ETag')])->assertStatus(304);

        $this->getJson('/v1/admin/pages')->assertJsonPath('data.2.id', 'care-clean')->assertJsonPath('data.2.changed', 1);
        $log = AuditLog::sole();
        $this->assertSame(['Contenu publié', 'Page Hope Care & Clean', 'Bandeau, Titre'], [$log->action, $log->object, $log->after]);
    }

    #[Test]
    public function remettre_le_texte_d_origine(): void
    {
        $this->connecter();
        $this->publier('care-clean', [self::TITRE => 'Essai'])->assertOk();
        $this->publier('care-clean', [], [self::TITRE])->assertOk();
        $this->assertSame(0, SiteContent::count());
    }

    #[Test]
    public function une_cle_inconnue_ou_d_une_autre_page_est_refusee(): void
    {
        $this->connecter();
        $this->publier('care-clean', ['site:apiBaseUrl' => 'https://exemple.com'])->assertUnprocessable();
        $this->publier('accueil', [self::TITRE => 'Essai'])->assertUnprocessable();
        $this->publier('inconnue', [])->assertNotFound();
        $this->assertSame(0, SiteContent::count());
    }

    #[Test]
    public function un_texte_vide_est_refuse_sauf_s_il_est_facultatif(): void
    {
        $this->connecter();
        $this->publier('care-clean', [self::TITRE => ''])->assertUnprocessable()->assertJsonPath('message', '« Bandeau, Titre » est vide : ce champ est à remplir.');

        $this->publier('coordonnees', ['legal:rccm' => 'RB/COT/27 B 00000'])->assertOk();
        $this->publier('coordonnees', ['legal:rccm' => ''])->assertOk();
        $this->assertSame(0, SiteContent::count());
    }

    #[Test]
    public function questions_frequentes_la_traduction_peut_attendre(): void
    {
        $this->connecter();
        $fr = [['q' => 'Une question ?', 'a' => 'Une réponse.']];
        $this->publier('care-clean', ['care-clean:fr.faq.items' => $fr, 'care-clean:en.faq.items' => [['q' => '', 'a' => '']]])->assertOk();
        $this->assertSame($fr, $this->getJson('/v1/content')->json('values')['care-clean:fr.faq.items']);

        $this->publier('care-clean', ['care-clean:fr.faq.items' => [['q' => '', 'a' => 'Une réponse.']]])
            ->assertUnprocessable()->assertJsonPath('message', '« Questions fréquentes et zones, Questions et réponses, ligne 1, Question » est vide : ce champ est à remplir.');
    }

    #[Test]
    public function toutes_les_valeurs_de_depart_sont_acceptees(): void
    {
        $this->connecter(Role::Administrateur);
        foreach (app(SiteCatalogue::class)->pages() as $page) {
            $values = [];
            foreach (app(SiteCatalogue::class)->fields($page) as $key => $field) {
                $value = isset($field['key']) ? $field['value'] : (isset($field['values']) ? $field['values'][$field['lang']] : 'site:photo');
                if ($value !== null) {
                    $values[$key] = $value;
                }
            }
            foreach (array_chunk($values, 400, true) as $chunk) {
                $this->publier($page['id'], $chunk)->assertOk();
            }
        }
        $this->assertGreaterThan(1900, SiteContent::count());
        $this->getJson('/v1/content')->assertOk();
    }

    #[Test]
    public function envoi_d_une_photo(): void
    {
        Storage::fake(Media::DISK);
        $this->connecter();
        $photo = $this->post('/v1/admin/media', ['file' => UploadedFile::fake()->image('Façade.jpg', 1600, 900)], ['Accept' => 'application/json'])
            ->assertCreated()->assertJsonPath('data.width', 1600)->json('data.photo');
        $this->assertMatchesRegularExpression('~^media/[a-z0-9]{20}\.jpg$~', $photo);
        Storage::disk(Media::DISK)->assertExists($photo);
        $this->getJson('/v1/admin/media')->assertOk()->assertJsonPath('data', [['photo' => $photo, 'name' => 'Façade.jpg', 'width' => 1600, 'height' => 900]]);

        $this->publier('care-clean', ['photo:/care-clean:bandeau' => "{$photo}#50,30"])->assertOk();
        $this->app['auth']->forgetGuards();
        $response = $this->get("/v1/{$photo}")->assertOk();
        $this->assertStringContainsString('immutable', $response->headers->get('Cache-Control'));
        $this->get('/v1/media/inconnue.jpg')->assertNotFound();
    }

    #[Test]
    public function un_fichier_qui_n_est_pas_une_photo_est_refuse(): void
    {
        Storage::fake(Media::DISK);
        $this->connecter();
        foreach ([UploadedFile::fake()->createWithContent('photo.jpg', '<?php echo 1;'), UploadedFile::fake()->createWithContent('logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')] as $file) {
            $this->post('/v1/admin/media', ['file' => $file], ['Accept' => 'application/json'])->assertUnprocessable();
        }
        $this->assertSame(0, Media::count());
    }

    #[Test]
    public function seuls_les_roles_prevus_modifient_le_site(): void
    {
        $this->getJson('/v1/admin/pages')->assertUnauthorized();
        foreach ([Role::Gestionnaire, Role::Rh, Role::Comptabilite] as $role) {
            $this->connecter($role);
            $this->getJson('/v1/admin/pages')->assertForbidden();
            $this->publier('care-clean', [self::TITRE => 'Essai'])->assertForbidden();
            $this->getJson('/v1/admin/tourism')->assertForbidden();
        }
        $this->connecter(Role::Administrateur);
        $this->getJson('/v1/admin/pages')->assertOk()->assertJsonPath('rebuild', false);
    }

    #[Test]
    public function remettre_le_site_en_ligne(): void
    {
        $this->connecter();
        $this->postJson('/v1/admin/pages/rebuild')->assertNotFound();

        config(['hope.deploy_hook' => 'https://api.vercel.com/hook']);
        Http::fake(['api.vercel.com/*' => Http::sequence()->push(['job' => []], 201)->push([], 500)]);
        $this->postJson('/v1/admin/pages/rebuild')->assertOk();
        $this->postJson('/v1/admin/pages/rebuild')->assertUnprocessable();
    }
}
