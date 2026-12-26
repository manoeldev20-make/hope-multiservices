# Tableau de bord Hope Multiservices

React, Vite et Tailwind. Relié au serveur Laravel du dossier `backend/`, module par module : connexion, droits, demandes, équipe, journal et recrutement viennent déjà de lui.

```
npm install
npm run dev      # http://localhost:5180, avec « php artisan serve » lancé dans backend/
npm run build    # dossier dist/
```

Premier compte : `php artisan hope:admin` dans `backend/`. Les suivants se créent dans l'écran Administration.

- `src/screens` : les 16 écrans du cahier des charges (§7)
- `src/store/server.js` : modules déjà reliés au serveur. Pour en relier un autre, ajouter ici ses listes et ses actions
- `src/store/mutations.js`, `src/data/seed.js` : actions et données fictives des écrans pas encore reliés
- `src/lib/api.js` : appels au serveur ; `src/hooks` : lecture (`useResource`) et actions (`useAction`)
- `npm test` : règles de prix, d'annulation, de statuts et de droits

Les écrans et blocs pas encore reliés portent l'étiquette « Données de démonstration ».

En ligne, le tableau de bord et l'API doivent répondre sous la même adresse (`/v1` renvoyé vers Laravel), sinon le cookie de connexion n'est pas transmis.
