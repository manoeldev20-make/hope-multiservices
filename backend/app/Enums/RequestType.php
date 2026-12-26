<?php

namespace App\Enums;

/** Formulaires de demande du site. */
enum RequestType: string
{
    case CareClean = 'devis-care-clean';
    case Conciergerie = 'conciergerie';
    case Signature = 'signature';
    case Welcome = 'hotesses-accueil';
    case Entreprise = 'entreprise';
    case Tourisme = 'tourisme';
    case Contact = 'contact';

    public function label(): string
    {
        return match ($this) {
            self::CareClean => 'Devis Care & Clean',
            self::Conciergerie => 'Conciergerie',
            self::Signature => 'Signature confidentielle',
            self::Welcome => 'Hôtesses et accueil',
            self::Entreprise => 'Entreprise',
            self::Tourisme => 'Guide et tourisme',
            self::Contact => 'Contact',
        };
    }

    /** Marque imposée par le formulaire ; null : le visiteur la choisit (Contact, Entreprises). */
    public function brand(): ?Brand
    {
        return match ($this) {
            self::CareClean => Brand::CareClean,
            self::Conciergerie => Brand::Conciergerie,
            self::Signature => Brand::Signature,
            self::Welcome => Brand::Welcome,
            self::Tourisme => Brand::Tourisme,
            self::Entreprise, self::Contact => null,
        };
    }
}
