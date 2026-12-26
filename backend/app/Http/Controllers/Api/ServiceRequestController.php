<?php

namespace App\Http\Controllers\Api;

use App\Actions\RegisterServiceRequest;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreServiceRequest;
use Illuminate\Http\JsonResponse;

class ServiceRequestController extends Controller
{
    /** POST /v1/requests : tous les formulaires de demande du site. */
    public function store(StoreServiceRequest $request, RegisterServiceRequest $register): JsonResponse
    {
        // Un robot reçoit la même réponse qu'un visiteur, mais rien n'est enregistré
        if ($request->isSpam()) {
            return response()->json(['reference' => null], 201);
        }

        $serviceRequest = $register($request->toAttributes());

        return response()->json(['reference' => $serviceRequest->reference], 201);
    }
}
