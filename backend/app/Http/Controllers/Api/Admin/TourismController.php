<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveTourismEvent;
use App\Models\AuditLog;
use App\Models\SiteContent;
use App\Models\TourismEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Page Tourisme : événements, affichage choisi et ordre des sections. */
class TourismController extends Controller
{
    /** Sections de la page (site : app/config/tourism.js). */
    private const SECTIONS = ['highlights', 'program', 'calendar', 'stays', 'guide', 'gallery', 'offers', 'faq', 'cta'];

    private const SETTINGS = ['mode' => 'tourisme:settings.mode', 'sections' => 'tourisme:settings.sections'];

    public function index(): JsonResponse
    {
        $saved = SiteContent::whereIn('key', self::SETTINGS)->pluck('value', 'key');

        return response()->json([
            'data' => TourismEvent::orderBy('month')->orderBy('id')->get()->map($this->resource(...)),
            'mode' => $saved[self::SETTINGS['mode']] ?? 'auto',
            'sections' => $saved[self::SETTINGS['sections']] ?? array_map(fn (string $id) => ['id' => $id, 'on' => true], self::SECTIONS),
            'site' => config('hope.site_url'),
        ]);
    }

    public function store(SaveTourismEvent $request): JsonResponse
    {
        $event = TourismEvent::create(TourismEvent::columns($request->validated()));
        AuditLog::record('Événement créé', $event->data['name']['fr'], null, $this->state($event));

        return response()->json(['data' => $this->resource($event)], 201);
    }

    public function update(SaveTourismEvent $request, TourismEvent $event): JsonResponse
    {
        $before = $this->state($event);
        $event->fill(TourismEvent::columns($request->validated()));
        if ($event->isDirty()) {
            $event->save();
            AuditLog::record('Événement modifié', $event->data['name']['fr'], $before, $this->state($event));
        }

        return response()->json(['data' => $this->resource($event)]);
    }

    public function destroy(TourismEvent $event): JsonResponse
    {
        AuditLog::record('Événement supprimé', $event->data['name']['fr'], $this->state($event));
        $event->delete();

        return response()->json(['deleted' => true]);
    }

    public function settings(Request $request): JsonResponse
    {
        $data = $request->validate([
            'mode' => ['required', 'string', Rule::in(['auto', 'year', 'summer', ...TourismEvent::where('visible', true)->pluck('slug')])],
            'sections' => ['required', 'array', 'size:'.count(self::SECTIONS)],
            'sections.*.id' => ['required', 'distinct', Rule::in(self::SECTIONS)],
            'sections.*.on' => ['required', 'boolean'],
        ], ['mode.in' => 'Cet événement est masqué ou supprimé. Choisissez un autre affichage.']);

        foreach (self::SETTINGS as $name => $key) {
            SiteContent::updateOrCreate(['key' => $key], ['value' => $data[$name], 'user_id' => $request->user()->id]);
        }
        AuditLog::record('Page Tourisme réglée', 'Affichage et sections', null, $this->modeLabel($data['mode']));

        return $this->index();
    }

    private function resource(TourismEvent $event): array
    {
        return [...$event->forSite(), 'end' => $event->ends_on?->toDateString(), 'visible' => $event->visible, 'key' => $event->id, 'updatedAt' => $event->updated_at->toIso8601String()];
    }

    private function state(TourismEvent $event): string
    {
        return implode(', ', array_filter([$event->visible ? 'Visible' : 'Masqué', $event->featured ? 'à la une' : null, $event->starts_on?->format('d/m/Y')]));
    }

    private function modeLabel(string $mode): string
    {
        return ['auto' => 'Automatique, selon les dates', 'year' => 'Le Bénin toute l\'année', 'summer' => 'Vacances d\'été'][$mode]
            ?? TourismEvent::where('slug', $mode)->first()->data['name']['fr'];
    }
}
