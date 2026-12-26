<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

/** Filtre par jour de réception. Les jours sont ceux du Bénin, les dates enregistrées en UTC. */
trait ReceivedBetween
{
    public function scopeReceivedBetween(Builder $query, ?string $from, ?string $to): void
    {
        $day = fn (string $date) => Carbon::parse($date, 'Africa/Porto-Novo');
        $query->when($from, fn (Builder $q) => $q->where('created_at', '>=', $day($from)->startOfDay()->utc()));
        $query->when($to, fn (Builder $q) => $q->where('created_at', '<=', $day($to)->endOfDay()->utc()));
    }
}
