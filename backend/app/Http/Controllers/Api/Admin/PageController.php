<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\SiteContent;
use App\Services\ContentCleaner;
use App\Services\SiteCatalogue;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

/** Contenu des pages du site : textes, listes et photos (écran « Contenus »). */
class PageController extends Controller
{
    public function __construct(private SiteCatalogue $catalogue) {}

    public function index(): JsonResponse
    {
        $contents = SiteContent::with('user')->get()->keyBy('key')->toBase();

        return response()->json([
            'data' => $this->catalogue->pages()->reject(fn (array $page) => isset($page['screen']))->map(function (array $page) use ($contents) {
                $changed = $contents->only(array_keys($this->catalogue->fields($page)));
                $last = $changed->sortByDesc('updated_at')->first();

                return [
                    ...collect($page)->only(['id', 'name', 'path', 'hint']),
                    'changed' => $changed->count(),
                    'updatedAt' => $last?->updated_at->toIso8601String(),
                    'by' => $last?->user?->name,
                ];
            })->values(),
            'site' => config('hope.site_url'),
            'rebuild' => (bool) config('hope.deploy_hook'),
        ]);
    }

    public function show(string $id): JsonResponse
    {
        $page = $this->page($id);
        $values = SiteContent::whereIn('key', array_keys($this->catalogue->fields($page)))->pluck('value', 'key');

        return response()->json(['data' => [...$page, 'saved' => (object) $values->all(), 'site' => config('hope.site_url')]]);
    }

    /** values : nouvelles valeurs par clé ; reset : clés à remettre comme à l'origine. */
    public function update(Request $request, ContentCleaner $cleaner, string $id): JsonResponse
    {
        $request->validate(['values' => ['present', 'array', 'max:400'], 'reset' => ['array', 'max:400'], 'reset.*' => ['string']]);
        $page = $this->page($id);
        $fields = $this->catalogue->fields($page);
        $values = $request->input('values');
        $reset = $request->input('reset', []);
        if (array_diff([...array_keys($values), ...$reset], array_keys($fields))) {
            throw ValidationException::withMessages(['values' => 'Un champ a changé depuis l\'ouverture de cet écran. Rechargez la page.']);
        }

        $clean = [];
        foreach ($values as $key => $value) {
            $clean[$key] = $cleaner->clean($key, $fields[$key], $value);
        }
        // Champ facultatif vidé : retour à l'origine, c'est-à-dire vide
        $reset = [...$reset, ...array_keys(array_filter($clean, fn ($value) => $value === null))];

        DB::transaction(function () use ($clean, $reset, $request) {
            SiteContent::whereIn('key', $reset)->delete();
            foreach (array_diff_key($clean, array_flip($reset)) as $key => $value) {
                SiteContent::updateOrCreate(['key' => $key], ['value' => $value, 'user_id' => $request->user()->id]);
            }
        });

        $touched = array_unique([...array_keys($clean), ...$reset]);
        if ($touched) {
            $labels = array_unique(array_map(fn (string $key) => $fields[$key]['label'], $touched));
            $more = count($labels) - 5;
            AuditLog::record('Contenu publié', isset($page['screen']) ? $page['name'] : "Page {$page['name']}", null, implode(' ; ', array_slice($labels, 0, 5)).($more > 0 ? " et {$more} autres" : ''));
        }

        return $this->show($id);
    }

    /** Page demandée, si le rôle permet de la modifier. */
    private function page(string $id): array
    {
        $page = $this->catalogue->page($id);
        Gate::authorize($page['right'] ?? 'content.edit');

        return $page;
    }

    /** Reconstruit le site sur Vercel : les pages lues par Google et les aperçus WhatsApp reprennent le contenu publié. */
    public function rebuild(): JsonResponse
    {
        $hook = config('hope.deploy_hook');
        abort_unless((bool) $hook, 404);
        if (! rescue(fn () => Http::timeout(10)->post($hook)->successful(), false)) {
            throw ValidationException::withMessages(['site' => 'Vercel ne répond pas. Réessayez dans quelques minutes.']);
        }
        AuditLog::record('Site remis en ligne', 'Contenu publié');

        return response()->json(['started' => true]);
    }
}
