<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/** Événement de la page Tourisme. slug : identifiant dans l'adresse, fixé à la création. */
class TourismEvent extends Model
{
    /** Couleurs de la page quand l'événement est à la une (site : app/app.css). */
    public const AMBIANCES = ['vodun', 'ocean', 'savane', 'scene'];

    protected $fillable = ['slug', 'visible', 'featured', 'starts_on', 'ends_on', 'month', 'data'];

    protected static function booted(): void
    {
        static::creating(function (TourismEvent $event) {
            $event->slug ??= Str::limit(Str::slug($event->data['name']['fr']), 60, '').'-'.Str::lower(Str::random(4));
        });
    }

    protected function casts(): array
    {
        return ['visible' => 'boolean', 'featured' => 'boolean', 'starts_on' => 'date:Y-m-d', 'ends_on' => 'date:Y-m-d', 'data' => 'json'];
    }

    /** Même forme que les événements de départ du site (app/content/tourismEvents.js). */
    public function forSite(): array
    {
        return [
            ...$this->data,
            'id' => $this->slug,
            'featured' => $this->featured,
            'month' => $this->month,
            'start' => $this->starts_on?->toDateString(),
            'end' => ($this->ends_on ?? $this->starts_on)?->toDateString(),
        ];
    }

    /** Événement au format du site → colonnes de la table. */
    public static function columns(array $event): array
    {
        return [
            'visible' => $event['visible'] ?? true,
            'featured' => $event['featured'] ?? false,
            'starts_on' => $event['start'] ?? null,
            'ends_on' => $event['end'] ?? null,
            'month' => isset($event['start']) ? (int) substr($event['start'], 5, 2) : $event['month'],
            'data' => collect($event)->except(['id', 'visible', 'featured', 'start', 'end', 'month'])->all(),
        ];
    }
}
