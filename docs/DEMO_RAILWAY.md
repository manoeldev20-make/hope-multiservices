# Mettre la démo en ligne

| Partie | Où | Dossier | Adresse |
|---|---|---|---|
| Site | Vercel, projet `hope-multiservices` (déjà créé) | racine | https://hope-multiservices.vercel.app |
| Tableau de bord | Vercel, projet `hope-multiservices-gestion` | `admin` | https://hope-multiservices-gestion.vercel.app |
| Serveur Laravel | Railway, service `api` | `backend` | https://hope-multiservices-api.up.railway.app |
| Base de données | Railway, service `MySQL` | | privée |

**En ligne depuis le 26/12/2026.** Chaque `git push` sur `main` met à jour le site, le tableau de bord et, si `backend/` a changé, le serveur.
Les étapes ci-dessous servent à tout recréer.

Si Railway donne une autre adresse au serveur, la corriger dans `admin/vercel.json` et dans `VITE_API_URL` (étape 4).

## 1. Envoyer le code, depuis la racine

```
npm run build
git add .
git status
git commit -m "Version de demo"
git push
```

Dans la liste de `git status`, il ne doit y avoir aucun fichier `.env`.

## 2. Railway

1. Compte sur https://railway.com, avec le compte GitHub. Autoriser le dépôt dans https://github.com/apps/railway-app.
2. Nouveau projet vide, puis **+ New > Database > MySQL**.
3. **+ New > Empty Service**, nommé `api`. Dans **Settings** :
   - **Root Directory** : `/backend`
   - **Pre-Deploy Command** : `sh railway/avant-deploiement.sh`
   - **Healthcheck Path** : `/up`
4. Volume relié à `api`, chemin `/app/storage/app/private` (les CV et les photos envoyées depuis le tableau de bord).
5. Onglet **Variables > RAW Editor** : coller `backend/railway/variables.txt`, puis remplir la clé et le premier compte.
   La clé vient de `php artisan key:generate --show`, lancé dans `backend`. Menu « … » de ces variables : **Seal**, pour les cacher.
6. **Settings > Connect Repo** : dépôt `hope-multiservices`, branche `main`. Puis **Deploy**.
7. **Settings > Networking > Generate Domain**, à renommer `hope-multiservices-api`, port **8080** (celui que Railway attribue).

Contrôle : https://hope-multiservices-api.up.railway.app/v1/jobs affiche les postes.

## 3. Tableau de bord (Vercel)

Nouveau projet depuis le même dépôt, nom `hope-multiservices-gestion`, **Root Directory** `admin`. Aucune variable.
Après la première connexion, effacer `HOPE_FIRST_ADMIN_EMAIL` et `HOPE_FIRST_ADMIN_PASSWORD` dans Railway.

## 4. Relier le site (Vercel)

Projet `hope-multiservices`, variable `VITE_API_URL` = `https://hope-multiservices-api.up.railway.app/v1`, puis **Redeploy**.

Dans Railway, service `api` :
- `HOPE_SITE_URL` = adresse du site, pour les boutons « Voir la page » du tableau de bord ;
- `HOPE_DEPLOY_HOOK` (facultatif), pour le bouton « Reconstruire le site ». L'adresse se crée dans Vercel, projet `hope-multiservices`,
  **Settings > Git > Deploy Hooks**, branche `main`. Elle est secrète : la coller directement dans Railway, puis **Seal**.

## Limites

- Essai Railway : 5 $ de crédit sur 30 jours, sans carte. Ensuite les services s'arrêtent : passer à l'offre Hobby (5 $ par mois) pour continuer.
  Les données d'un compte d'essai sont supprimées 30 jours après la fin du crédit.
- Les e-mails ne partent pas : ils s'écrivent dans les journaux (`MAIL_MAILER=log`). Railway n'autorise l'envoi par SMTP
  qu'à partir de l'offre Pro ; avec Hobby, il faut un service d'envoi comme Resend.
- Mot de passe oublié et invitations : ces e-mails ne partent pas non plus ; le lien se lit dans les journaux du service `api`.
- La suppression automatique des anciennes candidatures (chaque nuit) n'est pas lancée pour la démo.
- Offre gratuite de Vercel : usage non commercial seulement.

Sources : [Laravel sur Railway](https://railway.com/guides/laravel), [essai et offre gratuite](https://docs.railway.com/pricing/free-plan),
[volumes](https://docs.railway.com/volumes), [e-mails](https://docs.railway.com/networking/outbound-networking).
