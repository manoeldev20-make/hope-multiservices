<?php

namespace App\Providers;

use App\Enums\Permission;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Middleware\TrustProxies;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        if ($proxies = config('hope.trusted_proxies')) {
            TrustProxies::at($proxies);
        }

        // Un droit = une règle, utilisable dans les routes : can:requests.edit
        foreach (Permission::cases() as $permission) {
            Gate::define($permission->value, fn (User $user) => $user->allows($permission));
        }

        // Photos du site : tous ceux qui modifient des textes, des logements ou des véhicules
        Gate::define('media.send', fn (User $user) => $user->allows(Permission::EditContent) || $user->allows(Permission::EditListings) || $user->allows(Permission::EditVehicles));

        // Formulaires publics. Limites larges : plusieurs clients d'un opérateur mobile partagent la même adresse IP.
        RateLimiter::for('forms', fn (Request $request) => [
            Limit::perMinute(10)->by('minute:'.$request->ip()),
            Limit::perDay(200)->by('jour:'.$request->ip()),
        ]);

        // Connexion, en plus du blocage de 15 minutes par compte (LoginLock)
        RateLimiter::for('auth', fn (Request $request) => Limit::perMinute(60)->by($request->ip()));
    }
}
