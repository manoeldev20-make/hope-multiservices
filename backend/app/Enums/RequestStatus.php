<?php

namespace App\Enums;

enum RequestStatus: string
{
    case Nouvelle = 'nouvelle';
    case EnCours = 'en_cours';
    case DevisEnvoye = 'devis_envoye';
    case Gagnee = 'gagnee';
    case Perdue = 'perdue';

    public function label(): string
    {
        return match ($this) {
            self::Nouvelle => 'Nouvelle',
            self::EnCours => 'En cours',
            self::DevisEnvoye => 'Devis envoyé',
            self::Gagnee => 'Gagnée',
            self::Perdue => 'Perdue',
        };
    }
}
