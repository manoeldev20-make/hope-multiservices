<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\Permission;
use App\Enums\RequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\ServiceRequestResource;
use App\Models\ServiceRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Accueil : ce que la personne connectée doit traiter, selon son rôle. */
class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user->allows(Permission::EditRequests)) {
            return response()->json(['requests' => ['total' => 0, 'items' => []]]);
        }

        $new = ServiceRequest::visibleTo($user)->where('status', RequestStatus::Nouvelle->value);

        return response()->json(['requests' => [
            'total' => $new->count(),
            'items' => ServiceRequestResource::collection($new->with('assignee')->oldest('id')->limit(20)->get()),
        ]]);
    }
}
