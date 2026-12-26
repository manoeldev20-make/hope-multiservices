<?php

namespace App\Enums;

enum ApplicationStatus: string
{
    case Nouvelle = 'nouvelle';
    case Contactee = 'contactee';
    case Entretien = 'entretien';
    case Retenue = 'retenue';
    case Refusee = 'refusee';

    public function label(): string
    {
        return match ($this) {
            self::Nouvelle => 'Nouvelle',
            self::Contactee => 'Contactée',
            self::Entretien => 'Entretien',
            self::Retenue => 'Retenue',
            self::Refusee => 'Refusée',
        };
    }
}
