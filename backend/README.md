# Hope Multiservices : serveur (API Laravel)

Reçoit les demandes du site et alimente le tableau de bord (`admin/`). PHP 8.4 ou plus, MySQL.

## Installer

```
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed      # données de départ : postes et événements affichés sur le site
php artisan hope:admin    # premier compte du tableau de bord
```

Créer avant la base `hope_multiservices` dans MySQL. Les réglages propres au projet sont dans `.env` (`HOPE_…`).

## Lancer en local

```
php artisan serve        # API sur http://127.0.0.1:8000/v1
php artisan queue:work   # envoi des e-mails d'alerte
php artisan test
```

Côté site, copier `.env.example` en `.env` à la racine du dépôt (`VITE_API_URL`), puis relancer `npm run dev`.
Sans cette adresse, les formulaires ouvrent la messagerie du visiteur, avec un e-mail prêt à partir vers l'entreprise.

## Où trouver quoi

| Sujet | Fichier |
| --- | --- |
| Adresses de l'API | `routes/api.php` (site), `routes/admin.php` (tableau de bord) |
| Rôles et droits | `app/Enums/Role.php`, `app/Enums/Permission.php` |
| Connexion en deux étapes | `AuthController.php`, `app/Services/TwoFactor.php`, `app/Services/LoginLock.php` |
| Contrôle d'une demande, d'une candidature | `app/Http/Requests/StoreServiceRequest.php`, `StoreApplication.php` |
| Enregistrement et alerte | `app/Actions/` |
| Contenu du site : ce qui est modifiable | `database/contenus/pages/` (un fichier par page), `app/Services/SiteCatalogue.php` |
| Logements, véhicules, pop-up et leurs prix | `database/contenus/listes/`, `ListController.php` ; informations internes : `ProductInfo.php` |
| Planning, dates déjà prises | `PlanningController.php`, `app/Models/PlanningEntry.php` |
| Contrôle d'un contenu, d'un événement | `app/Services/ContentCleaner.php`, `app/Http/Requests/SaveTourismEvent.php` |
| Contenu lu par le site | `ContentController.php` (`/v1/content`), `MediaController.php` (`/v1/media/…`) |
| Tâches automatiques (chaque nuit…) | `routes/console.php`, `app/Console/Commands/` |
| Formulaires, marques, statuts | `app/Enums/` |
| Messages d'erreur FR et EN | `lang/fr/forms.php`, `lang/en/forms.php` |
| Limite d'envois par visiteur | `app/Providers/AppServiceProvider.php` |

## Bon à savoir

- Tous les envois des formulaires arrivent dans la boîte `HOPE_COMPANY_EMAIL` (réponses et CV compris). Une demande Signature n'y laisse que sa référence.
- Vrais envois : `MAIL_MAILER=smtp` avec les réglages de la boîte de l'entreprise, et `php artisan queue:work` lancé.
- En local, les e-mails ne partent pas : ils s'écrivent dans `storage/logs/laravel.log` (`MAIL_MAILER=log`).
- Les CV sont dans `storage/app/private/cv`, jamais accessibles par une adresse publique.
- Les photos du site envoyées par l'équipe sont dans `storage/app/private/media` : à inclure dans les sauvegardes, avec la base.
- `db:seed` peut être relancé sans risque : il n'écrase ni les postes, ni les événements déjà présents.
- Téléphone perdu : un administrateur réinitialise la double authentification dans l'écran Administration.
- En ligne : lancer `php artisan schedule:run` chaque minute (cron) pour les tâches automatiques.
- Démo sur Railway : `Dockerfile`, `Caddyfile`, dossier `railway/` et la marche à suivre dans `docs/DEMO_RAILWAY.md`.
- En ligne : PHP doit accepter des fichiers de 5 Mo pour les CV (`upload_max_filesize=6M`, `post_max_size=8M`).
- En ligne : `APP_DEBUG=false`, `SESSION_SECURE_COOKIE=true`, et `/v1` servi sous la même adresse que le tableau de bord.
