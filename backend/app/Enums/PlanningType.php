<?php

namespace App\Enums;

/** Dates occupées au planning. Mêmes noms que dans admin/src/lib/planning.js. */
enum PlanningType: string
{
    case Reservation = 'reservation';
    case Option = 'option';
    case Indisponible = 'indisponible';

    public function label(): string
    {
        return match ($this) {
            self::Reservation => 'Réservation',
            self::Option => 'Option',
            self::Indisponible => 'Indisponible',
        };
    }
}
