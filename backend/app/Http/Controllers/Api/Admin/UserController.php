<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\AuditLog;
use App\Models\User;
use App\Services\TwoFactor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Comptes de l'équipe (BE-02) : un compte par personne, désactivé à son départ, jamais supprimé. */
class UserController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return UserResource::collection(User::orderBy('name')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $user = User::create([...$this->validated($request), 'active' => true]);
        AuditLog::record('Compte créé', $user->name, null, $user->role->label());

        return $this->invited($user)->response()->setStatusCode(201);
    }

    public function update(Request $request, User $user): UserResource
    {
        $data = $this->validated($request, $user);
        $before = $user->role;
        $user->fill($data);

        if ($user->is($request->user()) && $user->isDirty(['role', 'active'])) {
            throw ValidationException::withMessages(['role' => 'Vous ne pouvez pas changer votre rôle ni désactiver votre propre compte.']);
        }

        if ($user->isDirty('active')) {
            AuditLog::record($user->active ? 'Compte réactivé' : 'Compte désactivé', $user->name);
        }

        if ($user->isDirty('role')) {
            AuditLog::record('Rôle modifié', $user->name, $before->label(), $user->role->label());
        }

        if ($user->isDirty(['name', 'email'])) {
            AuditLog::record('Compte modifié', $user->name, $user->getOriginal('email'), $user->email);
        }

        $user->save();

        if (! $user->active) {
            $user->endSessions();
        }

        return new UserResource($user);
    }

    /** Renvoie le lien pour choisir son mot de passe. */
    public function invite(User $user): UserResource
    {
        AuditLog::record('Lien de mot de passe envoyé', $user->name);

        return $this->invited($user);
    }

    /** Téléphone perdu ou changé. */
    public function resetTwoFactor(User $user, TwoFactor $twoFactor): UserResource
    {
        $twoFactor->reset($user);
        AuditLog::record('Double authentification réinitialisée', $user->name);

        return new UserResource($user);
    }

    private function validated(Request $request, ?User $user = null): array
    {
        $request->merge(['email' => mb_strtolower(trim($request->string('email')))]);

        return $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', Rule::unique('users')->ignore($user)],
            'role' => ['required', Rule::enum(Role::class)],
            'active' => ['sometimes', 'boolean'],
        ]);
    }

    /** L'e-mail peut échouer (serveur d'envoi mal réglé) : le compte reste créé et l'écran le signale. */
    private function invited(User $user): UserResource
    {
        $sent = rescue(fn () => Password::broker('invitations')->sendResetLink(['email' => $user->email]) === Password::RESET_LINK_SENT, false);

        return (new UserResource($user))->additional(['sent' => $sent]);
    }
}
