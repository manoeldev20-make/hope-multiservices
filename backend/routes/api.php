<?php

use App\Http\Controllers\Api\ApplicationController;
use App\Http\Controllers\Api\ContentController;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\NewsletterController;
use App\Http\Controllers\Api\ServiceRequestController;
use Illuminate\Support\Facades\Route;

/*
 | API Hope Multiservices, préfixe /v1 (bootstrap/app.php).
 | Zone publique : appelée par le site, sans connexion.
 */
Route::middleware('throttle:forms')->group(function () {
    Route::post('/requests', [ServiceRequestController::class, 'store']);
    Route::post('/applications', [ApplicationController::class, 'store']);
    Route::post('/newsletter', [NewsletterController::class, 'store']);
});

// Contenu publié depuis le tableau de bord, et ses photos
Route::get('/content', ContentController::class);
Route::get('/media/{name}', MediaController::class);

Route::get('/jobs', [JobController::class, 'index']);
Route::get('/jobs/{slug}', [JobController::class, 'show']);
