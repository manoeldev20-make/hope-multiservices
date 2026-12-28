<?php

use App\Http\Controllers\Api\Admin\ApplicationController;
use App\Http\Controllers\Api\Admin\AuditLogController;
use App\Http\Controllers\Api\Admin\AuthController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\JobController;
use App\Http\Controllers\Api\Admin\ListController;
use App\Http\Controllers\Api\Admin\MediaController;
use App\Http\Controllers\Api\Admin\PageController;
use App\Http\Controllers\Api\Admin\PlanningController;
use App\Http\Controllers\Api\Admin\RequestController;
use App\Http\Controllers\Api\Admin\TourismController;
use App\Http\Controllers\Api\Admin\UserController;
use Illuminate\Support\Facades\Route;

/*
 | Tableau de bord, préfixe /v1/admin (bootstrap/app.php). Connexion par cookie de session.
 | Droits : app/Enums/Role.php.
 */
Route::prefix('auth')->middleware('throttle:auth')->controller(AuthController::class)->group(function () {
    Route::get('/session', 'show');
    Route::post('/login', 'login');
    Route::post('/code', 'code');
    Route::post('/logout', 'logout');
    Route::post('/forgot', 'forgot');
    Route::post('/password', 'password');
});

Route::middleware(['auth', 'team'])->group(function () {
    Route::get('/dashboard', DashboardController::class);

    Route::controller(RequestController::class)->group(function () {
        Route::middleware('can:requests.edit')->group(function () {
            Route::get('/requests', 'index');
            Route::get('/requests/{id}', 'show')->whereNumber('id');
            Route::patch('/requests/{id}', 'update')->whereNumber('id');
            Route::post('/requests/{id}/take', 'take')->whereNumber('id');
            Route::post('/requests/{id}/notes', 'note')->whereNumber('id');
        });
        Route::get('/exports/requests', 'export')->middleware('can:exports.requests');
    });

    Route::middleware('can:jobs.edit')->group(function () {
        Route::apiResource('jobs', JobController::class)->only(['index', 'store', 'update']);
        Route::apiResource('applications', ApplicationController::class)->except('show');
        Route::post('/applications/{application}/comments', [ApplicationController::class, 'comment']);
        Route::get('/applications/{application}/cv', [ApplicationController::class, 'cv'])->middleware('signed:relative')->name('admin.applications.cv');
    });
    Route::get('/exports/applications', [ApplicationController::class, 'export'])->middleware('can:exports.applications');

    Route::middleware('can:content.edit')->group(function () {
        Route::get('/pages', [PageController::class, 'index']);
        Route::post('/pages/rebuild', [PageController::class, 'rebuild']);
        Route::get('/tourism', [TourismController::class, 'index']);
        Route::put('/tourism', [TourismController::class, 'settings']);
        Route::post('/tourism/events', [TourismController::class, 'store']);
        Route::put('/tourism/events/{event}', [TourismController::class, 'update']);
        Route::delete('/tourism/events/{event}', [TourismController::class, 'destroy']);
    });

    // Droit vérifié selon la page ou la liste (database/contenus)
    Route::get('/pages/{id}', [PageController::class, 'show']);
    Route::put('/pages/{id}', [PageController::class, 'update']);
    Route::controller(ListController::class)->prefix('/lists/{name}')->group(function () {
        Route::get('/', 'index');
        Route::post('/', 'store');
        Route::put('/order', 'order');
        Route::patch('/visibility', 'visibility');
        Route::patch('/prices', 'prices')->middleware('can:pricing.edit');
        Route::put('/items/{id}', 'update');
        Route::delete('/items/{id}', 'destroy');
    });

    Route::middleware('can:media.send')->group(function () {
        Route::get('/media', [MediaController::class, 'index']);
        Route::post('/media', [MediaController::class, 'store']);
    });

    Route::apiResource('planning', PlanningController::class)->except('show')->parameters(['planning' => 'entry'])->middleware('can:planning.edit');

    Route::middleware('can:admin.edit')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::patch('/users/{user}', [UserController::class, 'update']);
        Route::post('/users/{user}/invite', [UserController::class, 'invite']);
        Route::delete('/users/{user}/two-factor', [UserController::class, 'resetTwoFactor']);
        Route::get('/audit-log', AuditLogController::class);
    });
});
