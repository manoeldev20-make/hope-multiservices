<?php

namespace Tests\Feature;

use App\Enums\RequestStatus;
use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\ServiceRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class AdminRequestsTest extends TestCase
{
    use RefreshDatabase;

    private function connecter(Role $role): User
    {
        $user = User::factory()->role($role)->create();
        $this->actingAs($user);

        return $user;
    }

    #[Test]
    #[DataProvider('acces')]
    public function chaque_role_n_a_que_ses_droits(Role $role, int $demandes, int $export, int $equipe): void
    {
        $this->connecter($role);

        $this->getJson('/v1/admin/dashboard')->assertOk();
        $this->getJson('/v1/admin/requests')->assertStatus($demandes);
        $this->getJson('/v1/admin/exports/requests')->assertStatus($export);
        $this->getJson('/v1/admin/users')->assertStatus($equipe);
        $this->getJson('/v1/admin/audit-log')->assertStatus($equipe);
    }

    public static function acces(): array
    {
        return [
            'gestionnaire' => [Role::Gestionnaire, 200, 403, 403],
            'responsable' => [Role::Responsable, 200, 200, 403],
            'RH' => [Role::Rh, 403, 403, 403],
            'comptabilité' => [Role::Comptabilite, 403, 403, 403],
            'administrateur' => [Role::Administrateur, 200, 200, 200],
        ];
    }

    #[Test]
    public function sans_connexion_rien_n_est_lisible(): void
    {
        $id = ServiceRequest::factory()->create()->id;

        foreach (['dashboard', 'requests', "requests/{$id}", 'exports/requests', 'users', 'audit-log'] as $path) {
            $this->getJson("/v1/admin/{$path}")->assertUnauthorized()->assertJsonPath('code', 'unauthenticated');
        }
    }

    #[Test]
    public function les_demandes_signature_sont_cachees_aux_roles_non_autorises(): void
    {
        ServiceRequest::factory()->create();
        $signature = ServiceRequest::factory()->signature()->create();

        $this->connecter(Role::Gestionnaire);
        $this->getJson('/v1/admin/requests')->assertJsonPath('meta.total', 1);
        $this->getJson('/v1/admin/dashboard')->assertJsonPath('requests.total', 1);
        $this->getJson("/v1/admin/requests/{$signature->id}")->assertNotFound();
        $this->patchJson("/v1/admin/requests/{$signature->id}", ['status' => 'perdue'])->assertNotFound();
        $this->postJson("/v1/admin/requests/{$signature->id}/take")->assertNotFound();
        $this->postJson("/v1/admin/requests/{$signature->id}/notes", ['text' => 'Vu'])->assertNotFound();

        $this->connecter(Role::Responsable);
        $this->getJson('/v1/admin/requests')->assertJsonPath('meta.total', 2);
        $this->getJson("/v1/admin/requests/{$signature->id}")->assertOk()->assertJsonPath('data.brand', 'signature');
    }

    #[Test]
    public function suivi_d_une_demande(): void
    {
        $user = $this->connecter(Role::Gestionnaire);
        $item = ServiceRequest::factory()->create();

        $this->postJson("/v1/admin/requests/{$item->id}/take")
            ->assertOk()
            ->assertJsonPath('data.status', 'en_cours')
            ->assertJsonPath('data.assignedTo.name', $user->name);
        $this->patchJson("/v1/admin/requests/{$item->id}", ['status' => 'devis_envoye'])
            ->assertOk()
            ->assertJsonPath('data.history.1.text', 'Statut : Devis envoyé')
            ->assertJsonPath('data.history.1.by', $user->name);
        $this->postJson("/v1/admin/requests/{$item->id}/notes", ['text' => 'Rappeler lundi'])
            ->assertOk()
            ->assertJsonPath('data.notes.0.text', 'Rappeler lundi');
        $this->patchJson("/v1/admin/requests/{$item->id}", ['status' => 'inconnu'])->assertUnprocessable();

        $this->assertSame(RequestStatus::DevisEnvoye, $item->refresh()->status);
        $this->assertSame(['before' => 'En cours', 'after' => 'Devis envoyé'], AuditLog::latest('id')->first()->only(['before', 'after']));
    }

    #[Test]
    public function filtres_et_recherche(): void
    {
        $this->connecter(Role::Gestionnaire);
        ServiceRequest::factory()->create(['name' => 'Awa Test', 'phone' => '+229 01 66 12 34 56', 'source' => 'facebook']);
        ServiceRequest::factory()->create(['name' => 'Koffi Exemple', 'status' => 'gagnee']);
        // 23 h 30 en temps universel le 5 janvier : déjà le 6 au Bénin
        ServiceRequest::factory()->create(['name' => 'Nuit Tardive', 'created_at' => '2027-01-05 23:30:00']);

        $noms = fn (string $query) => $this->getJson("/v1/admin/requests?{$query}")->assertOk()->json('data.*.name');
        $this->assertSame(['Awa Test'], $noms('search=66%2012%2034'));
        $this->assertSame(['Awa Test'], $noms('source=facebook'));
        $this->assertSame(['Koffi Exemple'], $noms('search=koffi&status=gagnee'));
        $this->assertSame(['Nuit Tardive'], $noms('from=2027-01-06&to=2027-01-06'));
        $this->assertSame([], $noms('from=2027-01-05&to=2027-01-05'));
    }

    #[Test]
    public function l_export_est_note_dans_le_journal(): void
    {
        $this->connecter(Role::Responsable);
        ServiceRequest::factory()->count(2)->create();

        $this->getJson('/v1/admin/exports/requests')->assertOk()->assertJsonCount(2, 'data');
        $this->assertSame('2 lignes', AuditLog::sole()->object);
    }
}
