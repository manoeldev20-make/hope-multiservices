#!/bin/sh
# Railway, « Pre-Deploy Command » : sh railway/avant-deploiement.sh
# Joué avant chaque mise en ligne. Relançable sans risque : les données déjà présentes ne changent pas.
set -e

php artisan migrate --force
php artisan db:seed --force
php artisan hope:admin --depuis-reglages
