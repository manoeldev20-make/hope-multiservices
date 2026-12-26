<?php

namespace App\Enums;

/** Marques et pôles. Les valeurs sont celles du site (app/config/brands.js). */
enum Brand: string
{
    case CareClean = 'care-clean';
    case Conciergerie = 'conciergerie';
    case Signature = 'signature';
    case Welcome = 'hotesses-accueil';
    case Tourisme = 'tourisme';
    case General = 'general';

    public function label(): string
    {
        return match ($this) {
            self::CareClean => 'Hope Care & Clean',
            self::Conciergerie => 'Hope Conciergerie',
            self::Signature => 'Hope Signature',
            self::Welcome => 'Hope Welcome',
            self::Tourisme => 'Tourisme',
            self::General => 'Hope Multiservices',
        };
    }
}
