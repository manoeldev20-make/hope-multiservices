<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\User;
use App\Notifications\SetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use PHPUnit\Framework\Attributes\Test;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class TeamLoginTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'mot-de-passe';

    private function motDePasse(User $user, string $password = self::PASSWORD)
    {
        return $this->postJson('/v1/admin/auth/login', ['email' => $user->email, 'password' => $password]);
    }

    private function code(string $code)
    {
        return $this->postJson('/v1/admin/auth/code', ['code' => $code]);
    }

    /** Ce qu'affiche l'application sur le téléphone. */
    private function codeDuTelephone(User $user): string
    {
        return app(Google2FA::class)->getCurrentOtp($user->refresh()->two_factor_secret);
    }

    #[Test]
    public function premiere_connexion_la_personne_relie_son_application(): void
    {
        $user = User::factory()->create();
        $this->getJson('/v1/admin/auth/session')->assertOk()->assertExactJson(['step' => 'login']);

        $this->motDePasse($user)->assertOk()->assertJsonPath('step', 'setup')->assertJsonStructure(['secret', 'qr']);
        $this->getJson('/v1/admin/dashboard')->assertUnauthorized();

        $this->code($this->codeDuTelephone($user))
            ->assertOk()
            ->assertJsonPath('step', 'done')
            ->assertJsonPath('user.email', $user->email)
            ->assertJsonPath('user.role', 'gestionnaire')
            ->assertJsonPath('user.rights.0', 'requests.edit')
            ->assertJsonCount(8, 'recovery_codes');
        $this->getJson('/v1/admin/dashboard')->assertOk();
        $this->assertNotNull($user->refresh()->last_login_at);
        $this->assertSame('Connexion', AuditLog::sole()->action);
    }

    #[Test]
    public function un_code_ne_sert_qu_une_fois_et_un_code_de_secours_aussi(): void
    {
        $user = User::factory()->create();
        $this->motDePasse($user);
        $code = $this->codeDuTelephone($user);
        $secours = $this->code($code)->json('recovery_codes.0');
        $this->postJson('/v1/admin/auth/logout')->assertOk();
        $this->getJson('/v1/admin/dashboard')->assertUnauthorized();

        $this->motDePasse($user)->assertJsonPath('step', 'code')->assertJsonMissingPath('secret');
        $this->code($code)->assertUnprocessable();
        $this->code($secours)->assertOk()->assertJsonPath('step', 'done');
        $this->postJson('/v1/admin/auth/logout');

        $this->motDePasse($user);
        $this->code($secours)->assertUnprocessable();
    }

    #[Test]
    public function le_compte_est_bloque_15_minutes_apres_5_echecs(): void
    {
        $user = User::factory()->create();

        foreach (range(1, 4) as $essai) {
            $this->motDePasse($user, 'faux')->assertUnprocessable();
        }

        $this->motDePasse($user, 'faux')->assertTooManyRequests()->assertJsonPath('code', 'locked');
        $this->motDePasse($user)->assertTooManyRequests();

        $this->travel(16)->minutes();
        $this->motDePasse($user)->assertOk();
    }

    #[Test]
    public function un_compte_desactive_ne_peut_plus_rien_faire(): void
    {
        $user = User::factory()->create(['active' => false]);

        $this->motDePasse($user)->assertUnprocessable();
        $this->actingAs($user)->getJson('/v1/admin/dashboard')->assertUnauthorized();
    }

    #[Test]
    public function le_code_doit_suivre_le_mot_de_passe_de_moins_de_dix_minutes(): void
    {
        $user = User::factory()->create();
        $this->code('123456')->assertUnprocessable();

        $this->motDePasse($user);
        $this->travel(11)->minutes();
        $this->getJson('/v1/admin/auth/session')->assertExactJson(['step' => 'login']);
    }

    #[Test]
    public function mot_de_passe_oublie(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        $this->postJson('/v1/admin/auth/forgot', ['email' => 'inconnu@example.com'])->assertOk();
        Notification::assertNothingSent();
        $this->postJson('/v1/admin/auth/forgot', ['email' => $user->email])->assertOk();

        $token = Notification::sent($user, SetPassword::class)->sole()->token;
        $change = fn (string $token, string $password) => $this->postJson('/v1/admin/auth/password', ['email' => $user->email, 'token' => $token, 'password' => $password]);

        $change($token, 'court')->assertUnprocessable()->assertJsonStructure(['fields' => ['password']]);
        $change('faux', 'nouveau-mot-de-passe')->assertUnprocessable()->assertJsonStructure(['fields' => ['token']]);
        $change($token, 'nouveau-mot-de-passe')->assertOk();
        $change($token, 'encore-un-autre-mot')->assertUnprocessable();

        $this->motDePasse($user)->assertUnprocessable();
        $this->motDePasse($user, 'nouveau-mot-de-passe')->assertOk();
    }

    #[Test]
    public function le_premier_administrateur_se_cree_en_ligne_de_commande(): void
    {
        $this->artisan('hope:admin')
            ->expectsQuestion('Nom et prénom', 'Awa Test')
            ->expectsQuestion('Adresse e-mail', 'Awa@Example.com')
            ->expectsQuestion('Mot de passe (10 caractères au moins, rien ne s\'affiche pendant la saisie)', 'un-mot-de-passe')
            ->assertSuccessful();

        $this->assertSame(Role::Administrateur, User::where('email', 'awa@example.com')->sole()->role);
    }

    #[Test]
    public function a_la_mise_en_ligne_le_premier_administrateur_vient_des_reglages(): void
    {
        config(['hope.first_admin' => ['name' => 'Awa Test', 'email' => 'Awa@Example.com', 'password' => 'un-mot-de-passe']]);

        $this->artisan('hope:admin --depuis-reglages')->assertSuccessful();
        $this->artisan('hope:admin --depuis-reglages')->assertSuccessful(); // seconde mise en ligne : rien de plus

        $this->assertSame(Role::Administrateur, User::where('email', 'awa@example.com')->sole()->role);
    }

    #[Test]
    public function sans_reglages_aucun_administrateur_n_est_cree(): void
    {
        config(['hope.first_admin' => ['name' => 'Administrateur', 'email' => null, 'password' => null]]);

        $this->artisan('hope:admin --depuis-reglages')->assertSuccessful();

        $this->assertSame(0, User::count());
    }
}
