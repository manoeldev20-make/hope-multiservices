<?php

/** Réglages propres à Hope Multiservices (valeurs dans le fichier .env). */
$emails = fn (string $key) => array_values(array_filter(array_map('trim', explode(',', (string) env($key, '')))));

$company = trim((string) env('HOPE_COMPANY_EMAIL')) ?: 'contact@hope-groupe.com'; // À VALIDER par HOPE Groupe

return [

    // Boîte mail de l'entreprise : elle reçoit tous les envois des formulaires du site
    'company_email' => $company,

    // Adresse du tableau de bord, utilisée dans les e-mails
    'admin_url' => env('HOPE_ADMIN_URL', 'http://localhost:5180'),

    // Adresse du site public : boutons « Voir la page » du tableau de bord
    'site_url' => rtrim((string) env('HOPE_SITE_URL', 'http://localhost:5173'), '/'),

    // Vercel, Settings, Git, Deploy Hooks : adresse qui reconstruit le site (facultatif, à garder secrète)
    'deploy_hook' => env('HOPE_DEPLOY_HOOK'),

    // Autres destinataires, séparés par des virgules (vide : la boîte de l'entreprise) : demandes, candidatures
    'alert_emails' => $emails('HOPE_ALERT_EMAILS') ?: [$company],
    'job_alert_emails' => $emails('HOPE_JOB_ALERT_EMAILS') ?: [$company],

    // Premier administrateur, créé à la mise en ligne (hope:admin --depuis-reglages). À effacer du serveur ensuite.
    'first_admin' => [
        'name' => env('HOPE_FIRST_ADMIN_NAME', 'Administrateur'),
        'email' => env('HOPE_FIRST_ADMIN_EMAIL'),
        'password' => env('HOPE_FIRST_ADMIN_PASSWORD'),
    ],

    // Serveur placé derrière un relais (Railway : *) : retrouve l'adresse IP du visiteur. Vide partout ailleurs.
    'trusted_proxies' => env('HOPE_TRUSTED_PROXIES'),

    // Candidatures supprimées ce nombre de jours après le dernier contact (durée annoncée sur le site : 12 mois)
    'application_days' => 365,

];
