<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\User;
use App\Notifications\SetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class TeamTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
        $this->admin = User::factory()->role(Role::Administrateur)->create(['name' => 'Admin Test']);
        $this->actingAs($this->admin);
    }

    #[Test]
    public function une_personne_invitee_choisit_son_mot_de_passe(): void
    {
        $this->postJson('/v1/admin/users', ['name' => 'Awa Test', 'email' => 'Awa@Example.com', 'role' => 'rh'])
            ->assertCreated()
            ->assertJsonPath('sent', true)
            ->assertJsonPath('data.invited', true)
            ->assertJsonPath('data.active', true);

        $awa = User::where('email', 'awa@example.com')->sole();
        $mail = Notification::sent($awa, SetPassword::class)->sole();
        $this->assertTrue($mail->invitation);
        $this->assertStringContainsString('/mot-de-passe#email=awa%40example.com&jeton=', $mail->toMail($awa)->actionUrl);

        // Le lien d'invitation dure 3 jours, pas 1 heure
        $this->travel(2)->days();
        $this->postJson('/v1/admin/auth/password', ['email' => $awa->email, 'token' => $mail->token, 'password' => 'mon-mot-de-passe'])->assertOk();
        $this->assertNotNull($awa->refresh()->password);
    }

    #[Test]
    public function une_adresse_ne_sert_qu_a_un_compte(): void
    {
        $this->postJson('/v1/admin/users', ['name' => 'Double', 'email' => strtoupper($this->admin->email), 'role' => 'rh'])
            ->assertUnprocessable()
            ->assertJsonStructure(['fields' => ['email']]);
    }

    #[Test]
    public function role_et_compte_sont_modifiables_sauf_les_siens(): void
    {
        $user = User::factory()->create();
        $fiche = fn (User $u, array $changes) => [...$u->only('name', 'email'), 'role' => $u->role->value, 'active' => true, ...$changes];

        $this->patchJson("/v1/admin/users/{$user->id}", $fiche($user, ['role' => 'responsable']))->assertOk()->assertJsonPath('data.role', 'responsable');
        $this->assertSame('Responsable', AuditLog::sole()->after);
        $this->patchJson("/v1/admin/users/{$user->id}", $fiche($user->refresh(), ['active' => false]))->assertOk()->assertJsonPath('data.active', false);

        $this->patchJson("/v1/admin/users/{$this->admin->id}", $fiche($this->admin, ['role' => 'rh']))->assertUnprocessable();
        $this->patchJson("/v1/admin/users/{$this->admin->id}", $fiche($this->admin, ['active' => false]))->assertUnprocessable();
        $this->assertTrue($this->admin->fresh()->active);
    }

    #[Test]
    public function telephone_perdu_la_double_authentification_est_remise_a_zero(): void
    {
        $user = User::factory()->create();
        $user->forceFill(['two_factor_secret' => 'ABCDEFGHIJKLMNOP', 'two_factor_confirmed_at' => now()])->save();

        $this->deleteJson("/v1/admin/users/{$user->id}/two-factor")->assertOk()->assertJsonPath('data.twoFactor', false);
        $this->assertNull($user->refresh()->two_factor_secret);
    }
}
