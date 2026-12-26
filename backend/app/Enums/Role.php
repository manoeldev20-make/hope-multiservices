<?php

namespace App\Enums;

/** Les cinq rôles de l'équipe (BE-02). Les droits sont vérifiés par le serveur à chaque appel. */
enum Role: string
{
    case Gestionnaire = 'gestionnaire';
    case Responsable = 'responsable';
    case Rh = 'rh';
    case Comptabilite = 'comptabilite';
    case Administrateur = 'administrateur';

    /** @return list<Permission> */
    public function permissions(): array
    {
        return match ($this) {
            self::Gestionnaire => [
                Permission::EditRequests, Permission::EditBookings, Permission::EditPlanning,
                Permission::ViewPayments, Permission::EditPayments, Permission::ViewRefunds, Permission::ProposeRefunds,
                Permission::EditCustomers, Permission::EditSubscriptions, Permission::EditListings, Permission::EditVehicles,
            ],
            // Signature : à confirmer par HOPE Groupe, le cahier des charges dit « rôles autorisés » (BE-07)
            self::Responsable => [
                Permission::EditRequests, Permission::SeeSignature, Permission::EditBookings, Permission::EditPlanning,
                Permission::ViewPayments, Permission::EditPayments, Permission::ViewRefunds, Permission::ValidateRefunds,
                Permission::EditCustomers, Permission::EditSubscriptions, Permission::EditListings, Permission::EditVehicles,
                Permission::EditPricing, Permission::ViewPartners, Permission::EditPartners, Permission::EditContent,
                Permission::ViewExports, Permission::ExportAccounting, Permission::ExportRequests,
            ],
            self::Rh => [Permission::EditJobs, Permission::ViewExports, Permission::ExportApplications],
            self::Comptabilite => [
                Permission::ViewPayments, Permission::ViewRefunds, Permission::ExecuteRefunds,
                Permission::ViewPartners, Permission::ViewExports, Permission::ExportAccounting,
            ],
            self::Administrateur => Permission::cases(),
        };
    }

    public function label(): string
    {
        return match ($this) {
            self::Gestionnaire => 'Gestionnaire',
            self::Responsable => 'Responsable',
            self::Rh => 'Responsable RH',
            self::Comptabilite => 'Comptabilité',
            self::Administrateur => 'Administrateur',
        };
    }
}
