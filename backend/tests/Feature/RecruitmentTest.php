<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Application;
use App\Models\AuditLog;
use App\Models\JobOpening;
use App\Models\User;
use App\Notifications\ApplicationReceived;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class RecruitmentTest extends TestCase
{
    use RefreshDatabase;

    private JobOpening $poste;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Notification::fake();
        config(['hope.job_alert_emails' => ['rh@example.com']]);
        $this->poste = JobOpening::factory()->create(['slug' => 'menage']);
    }

    private function postuler(array $changes = [])
    {
        return $this->post('/v1/applications', [
            'job' => 'menage', 'locale' => 'fr', 'name' => 'Awa Test', 'phone' => '+229 01 97 00 00 01', 'city' => 'Calavi',
            'experience' => '1–2 ans', 'languages' => 'Français, Fon', 'availability' => 'Lun, Mar · Matin', 'consent' => '1', ...$changes,
        ], ['Accept' => 'application/json']);
    }

    private function connecter(Role $role): void
    {
        $this->actingAs(User::factory()->role($role)->create());
    }

    #[Test]
    public function candidature_sans_cv(): void
    {
        $this->postuler()->assertCreated()->assertExactJson(['received' => true]);

        $application = Application::sole();
        $this->assertTrue($application->jobOpening->is($this->poste));
        $this->assertNull($application->cv_path);
        $this->assertNotNull($application->consented_at);

        Notification::assertSentOnDemandTimes(ApplicationReceived::class, 1);
        $mail = (new ApplicationReceived($application))->toMail(new AnonymousNotifiable);
        $this->assertStringContainsString('Nom : Awa Test', implode("\n", $mail->introLines));
        $this->assertSame([], [...$mail->attachments, ...$mail->rawAttachments]);
    }

    #[Test]
    public function le_cv_reste_prive(): void
    {
        $this->postuler(['cv' => UploadedFile::fake()->create('Mon CV.pdf', 300, 'application/pdf')])->assertCreated();
        $application = Application::sole();
        Storage::disk('local')->assertExists($application->cv_path);
        $this->assertStringNotContainsString('Mon CV', $application->cv_path);

        $this->connecter(Role::Rh);
        $lien = $this->getJson('/v1/admin/applications')->assertOk()->assertJsonPath('data.0.cv', 'Mon CV.pdf')->json('data.0.cvUrl');
        $this->get($lien)->assertOk()->assertDownload('Mon CV.pdf');
        $this->assertSame('CV ouvert', AuditLog::latest('id')->first()->action);

        // Sans signature, avec un autre rôle, après 5 minutes ou sans connexion : refusé
        $this->getJson("/v1/admin/applications/{$application->id}/cv")->assertForbidden();
        $this->connecter(Role::Gestionnaire);
        $this->getJson($lien)->assertForbidden();
        $this->connecter(Role::Rh);
        $this->travel(6)->minutes();
        $this->getJson($lien)->assertForbidden();
        $this->postJson('/v1/admin/auth/logout');
        $this->getJson($lien)->assertUnauthorized();
    }

    #[Test]
    public function un_fichier_qui_n_est_pas_un_cv_est_refuse(): void
    {
        $this->postuler(['cv' => UploadedFile::fake()->create('cv.exe', 10, 'application/x-msdownload')])->assertUnprocessable()->assertJsonStructure(['fields' => ['cv']]);
        $this->postuler(['cv' => UploadedFile::fake()->create('cv.pdf', 6000, 'application/pdf')])->assertUnprocessable();
        $this->postuler(['consent' => '0'])->assertUnprocessable();
        $this->postuler(['phone' => '12'])->assertUnprocessable();
        $this->postuler(['website' => 'http://spam.example'])->assertCreated()->assertExactJson(['received' => false]);

        $this->assertDatabaseCount('applications', 0);
        $this->assertSame([], Storage::disk('local')->allFiles());
    }

    #[Test]
    public function une_personne_qui_repostule_garde_une_seule_fiche(): void
    {
        $this->postuler(['cv' => UploadedFile::fake()->create('ancien.pdf', 10, 'application/pdf')]);
        $ancien = Application::sole()->cv_path;

        // Même numéro sans indicatif, nouveau CV, ville laissée vide
        $this->postuler(['phone' => '01 97 00 00 01', 'experience' => '3–5 ans', 'city' => '', 'cv' => UploadedFile::fake()->create('nouveau.pdf', 10, 'application/pdf')])->assertCreated();

        $application = Application::sole();
        $this->assertSame('3–5 ans', $application->experience);
        $this->assertSame('Calavi', $application->city);
        $this->assertSame('nouveau.pdf', $application->cv_name);
        $this->assertCount(1, $application->comments);
        Storage::disk('local')->assertMissing($ancien);

        // Un autre poste : une autre candidature
        $this->postuler(['job' => 'poste-ferme'])->assertCreated();
        $this->assertNull(Application::latest('id')->first()->job_opening_id);
        $this->assertDatabaseCount('applications', 2);
    }

    #[Test]
    public function le_site_ne_montre_que_les_postes_ouverts(): void
    {
        JobOpening::factory()->create(['slug' => 'ferme', 'open' => false]);
        JobOpening::factory()->create(['slug' => 'depasse', 'deadline' => now()->subDay()]);

        $this->getJson('/v1/jobs')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', 'menage');
        $this->getJson('/v1/jobs/menage')->assertOk();
        $this->getJson('/v1/jobs/ferme')->assertNotFound();
    }

    #[Test]
    public function l_equipe_rh_gere_postes_et_candidatures(): void
    {
        $this->connecter(Role::Rh);
        $poste = ['title' => 'Concierge', 'trade' => '', 'place' => 'Cotonou', 'contract' => 'CDD', 'missions' => '', 'profile' => '', 'deadline' => '', 'open' => true];

        $id = $this->postJson('/v1/admin/jobs', $poste)->assertCreated()->assertJsonPath('data.deadline', '')->json('data.id');
        $this->assertIsString($id);
        $this->putJson("/v1/admin/jobs/{$id}", [...$poste, 'open' => false])->assertOk()->assertJsonPath('data.open', false);
        $this->assertSame('Poste fermé', AuditLog::latest('id')->first()->action);
        $this->postJson('/v1/admin/jobs', [...$poste, 'title' => ''])->assertUnprocessable();

        $saisie = ['jobId' => $id, 'name' => 'Koffi Exemple', 'phone' => '+229 01 66 00 00 02', 'city' => '', 'experience' => 'Débutant', 'languages' => '', 'availability' => ''];
        $candidature = $this->postJson('/v1/admin/applications', $saisie)->assertCreated()->assertJsonPath('data.source', 'equipe')->json('data.id');
        $this->postJson('/v1/admin/applications', $saisie)->assertUnprocessable();
        $this->postJson('/v1/admin/applications', [...$saisie, 'jobId' => 'autre'])->assertCreated()->assertJsonPath('data.jobId', 'autre');
        $this->postJson('/v1/admin/applications', [...$saisie, 'jobId' => '999'])->assertUnprocessable();

        $this->travel(3)->days();
        $this->patchJson("/v1/admin/applications/{$candidature}", ['status' => 'entretien'])->assertOk()->assertJsonPath('data.status', 'entretien');
        $this->assertTrue(Application::find($candidature)->last_contact_at->isToday());
        $this->postJson("/v1/admin/applications/{$candidature}/comments", ['text' => 'Bon échange'])->assertOk()->assertJsonPath('data.comments.0.text', 'Bon échange');
        $this->getJson('/v1/admin/exports/applications')->assertOk()->assertJsonCount(2, 'data');

        $this->deleteJson("/v1/admin/applications/{$candidature}")->assertOk();
        $this->assertDatabaseMissing('application_comments', ['application_id' => $candidature]);
        $this->assertSame(0, AuditLog::where('object', 'like', '%Koffi%')->count());
    }

    #[Test]
    public function les_autres_roles_ne_voient_pas_le_recrutement(): void
    {
        foreach ([Role::Gestionnaire, Role::Responsable, Role::Comptabilite] as $role) {
            $this->connecter($role);
            $this->getJson('/v1/admin/applications')->assertForbidden();
            $this->getJson('/v1/admin/jobs')->assertForbidden();
            $this->getJson('/v1/admin/exports/applications')->assertForbidden();
        }
    }

    #[Test]
    public function les_candidatures_sont_supprimees_apres_12_mois(): void
    {
        $this->postuler(['cv' => UploadedFile::fake()->create('cv.pdf', 10, 'application/pdf')]);
        $ancienne = Application::sole();
        $ancienne->update(['last_contact_at' => now()->subDays(366)]);
        $recente = Application::factory()->create(['last_contact_at' => now()->subDays(364)]);

        $this->artisan('hope:purge-applications')->assertSuccessful();

        $this->assertTrue(Application::sole()->is($recente));
        Storage::disk('local')->assertMissing($ancienne->cv_path);
    }
}
