<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteContent;
use App\Models\TourismEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Contenu publié, lu par le site (app/lib/editable.js) : seulement ce que l'équipe a modifié, et les événements. */
class ContentController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $values = SiteContent::orderBy('key')->pluck('value', 'key')->all();
        $events = TourismEvent::orderBy('id')->get();
        // Table encore vide : le site garde ses événements de départ
        if ($events->isNotEmpty()) {
            $values['tourisme:events'] = $events->where('visible', true)->map->forSite()->values()->all();
        }

        $version = substr(sha1(json_encode($values)), 0, 12);
        $response = response()->json(['version' => $version, 'values' => (object) $values]);
        $response->setEtag($version)->headers->set('Cache-Control', 'public, no-cache');
        $response->isNotModified($request);

        return $response;
    }
}
