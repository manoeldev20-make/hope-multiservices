<?php

use App\Http\Middleware\EnsureTeamMember;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        apiPrefix: 'v1',
        // Tableau de bord : groupe « web », pour le cookie de session et la protection CSRF
        then: fn () => Route::middleware('web')->prefix('v1/admin')->group(base_path('routes/admin.php')),
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias(['team' => EnsureTeamMember::class]);
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(fn (Request $request) => $request->is('v1/*') || $request->expectsJson());

        // Même format d'erreur partout : code, message lisible, champs concernés
        $exceptions->render(function (ValidationException $e, Request $request) {
            if ($request->is('v1/*')) {
                return response()->json([
                    'code' => 'validation',
                    'message' => collect($e->errors())->flatten()->first(),
                    'fields' => $e->errors(),
                ], $e->status);
            }
        });

        $exceptions->render(function (AuthenticationException $e, Request $request) {
            if ($request->is('v1/*')) {
                return response()->json(['code' => 'unauthenticated', 'message' => 'Votre session a expiré. Reconnectez-vous.'], 401);
            }
        });

        $exceptions->render(function (HttpExceptionInterface $e, Request $request) {
            if (! $request->is('v1/*')) {
                return null;
            }

            app()->setLocale($request->input('locale') === 'en' ? 'en' : 'fr');
            [$code, $message] = match ($e->getStatusCode()) {
                403 => ['forbidden', 'Votre rôle ne donne pas accès à cette action.'],
                404 => ['not_found', 'Cet élément n\'existe pas ou n\'est plus disponible.'],
                419 => ['expired', 'La page est restée ouverte trop longtemps. Rechargez-la.'],
                429 => ['too_many', __('forms.too_many')],
                default => ['error', 'Une erreur est survenue. Réessayez.'],
            };

            return response()->json(['code' => $code, 'message' => $message], $e->getStatusCode(), $e->getHeaders());
        });
    })->create();
