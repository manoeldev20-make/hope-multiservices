<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Valeur modifiée par l'équipe, à la place de la valeur de départ du site. */
class SiteContent extends Model
{
    protected $fillable = ['key', 'value', 'user_id'];

    protected function casts(): array
    {
        return ['value' => 'json'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
