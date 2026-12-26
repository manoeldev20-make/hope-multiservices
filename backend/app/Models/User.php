<?php

namespace App\Models;

use App\Enums\Permission;
use App\Enums\Role;
use App\Notifications\SetPassword;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\DB;

/** Membre de l'équipe. Mot de passe vide : la personne n'a pas encore répondu à son invitation. */
#[Fillable(['name', 'email', 'password', 'role', 'active'])]
#[Hidden(['password', 'remember_token', 'two_factor_secret', 'two_factor_recovery_codes', 'two_factor_last_step'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => Role::class,
            'active' => 'boolean',
            'two_factor_secret' => 'encrypted',
            'two_factor_recovery_codes' => 'encrypted:array',
            'two_factor_confirmed_at' => 'datetime',
            'last_login_at' => 'datetime',
        ];
    }

    protected function email(): Attribute
    {
        return Attribute::set(fn (string $value) => mb_strtolower(trim($value)));
    }

    public function allows(Permission $permission): bool
    {
        return $this->active && in_array($permission, $this->role->permissions(), true);
    }

    /** Invitation ou mot de passe oublié : le même lien, valable un temps limité. */
    public function sendPasswordResetNotification($token): void
    {
        $this->notify(new SetPassword($token, invitation: $this->password === null));
    }

    /** Déconnecte la personne de tous ses appareils. */
    public function endSessions(): void
    {
        if (config('session.driver') === 'database') {
            DB::table(config('session.table'))->where('user_id', $this->id)->delete();
        }
    }
}
