<?php

namespace App\Http\Controllers\Api;

use App\Actions\RegisterApplication;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreApplication;
use Illuminate\Http\JsonResponse;

class ApplicationController extends Controller
{
    /** POST /v1/applications : candidature depuis le site. Un robot reçoit la même réponse, sans enregistrement. */
    public function store(StoreApplication $request, RegisterApplication $register): JsonResponse
    {
        if (! $request->isSpam()) {
            $register($request->toAttributes(), $request->file('cv'));
        }

        return response()->json(['received' => ! $request->isSpam()], 201);
    }
}
