<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\User */
class UserResource extends JsonResource
{
    private bool $rights = false;

    /** Ajoute les droits : seulement pour la personne connectée. */
    public function withRights(): static
    {
        $this->rights = true;

        return $this;
    }

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role->value,
            'active' => $this->active,
            'invited' => $this->password === null,
            'twoFactor' => $this->two_factor_confirmed_at !== null,
            'lastLogin' => $this->last_login_at?->toIso8601String(),
            'rights' => $this->when($this->rights, fn () => array_column($this->role->permissions(), 'value')),
        ];
    }
}
