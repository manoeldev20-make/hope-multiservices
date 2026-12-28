<?php

namespace App\Models;

use App\Enums\PlanningType;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Dates prises d'un logement ou d'un véhicule : réservation, option ou indisponibilité. */
class PlanningEntry extends Model
{
    protected $fillable = ['kind', 'product_id', 'unit', 'type', 'starts_on', 'ends_on', 'name', 'phone', 'reference', 'note', 'user_id'];

    protected function casts(): array
    {
        return ['type' => PlanningType::class, 'starts_on' => 'date:Y-m-d', 'ends_on' => 'date:Y-m-d', 'unit' => 'integer'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Même bien, mêmes jours. Logement : on peut arriver le jour d'un départ (l'un part à 11 h, l'autre arrive à 15 h).
     * Véhicule : le jour du retour compte encore.
     */
    public function scopeOverlapping(Builder $query, self $entry): void
    {
        [$before, $after] = $entry->kind === 'logements' ? ['<', '>'] : ['<=', '>='];
        $query->where($entry->only(['kind', 'product_id', 'unit']))
            ->whereKeyNot($entry->getKey())
            ->whereDate('starts_on', $before, $entry->ends_on)
            ->whereDate('ends_on', $after, $entry->starts_on);
    }

    /** « Réservation Awa Dossou, du 02/01/2027 au 05/01/2027 » */
    public function summary(): string
    {
        return trim("{$this->type->label()} {$this->name}").", du {$this->starts_on->format('d/m/Y')} au {$this->ends_on->format('d/m/Y')}";
    }
}
