<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\ApplicationStatus;
use App\Enums\TrafficSource;
use App\Http\Controllers\Controller;
use App\Http\Resources\ApplicationResource;
use App\Models\Application;
use App\Models\AuditLog;
use App\Models\JobOpening;
use App\Rules\PhoneNumber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Candidatures (BE-24). Le journal des actions garde le numéro de la candidature, jamais le nom :
 * il ne reste donc aucune trace de la personne après une suppression.
 */
class ApplicationController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return ApplicationResource::collection(Application::with('comments')->latest('id')->get());
    }

    /** Lignes de la période, pour le fichier Excel ou CSV préparé par le tableau de bord. */
    public function export(Request $request): AnonymousResourceCollection
    {
        $period = $request->validate(['from' => ['nullable', 'date_format:Y-m-d'], 'to' => ['nullable', 'date_format:Y-m-d']]);
        $rows = Application::with('comments')->receivedBetween($period['from'] ?? null, $period['to'] ?? null)->oldest('id')->get();
        AuditLog::record('Export des candidatures', trans_choice('{0} Aucune ligne|{1} 1 ligne|[2,*] :count lignes', $rows->count()));

        return ApplicationResource::collection($rows);
    }

    /** Candidature saisie par l'équipe (appel, visite au bureau). */
    public function store(Request $request): ApplicationResource
    {
        $data = $request->validate([
            'jobId' => ['required', Rule::when($request->input('jobId') !== 'autre', Rule::exists(JobOpening::class, 'id'))],
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:40', new PhoneNumber],
            'city' => ['nullable', 'string', 'max:120'],
            'experience' => ['nullable', 'string', 'max:60'],
            'languages' => ['nullable', 'string', 'max:200'],
            'availability' => ['nullable', 'string', 'max:200'],
        ]);
        $jobId = $data['jobId'] === 'autre' ? null : (int) $data['jobId'];

        if ($twin = Application::twin($jobId, $data['phone'])) {
            throw ValidationException::withMessages(['phone' => "Cette personne a déjà postulé à ce poste ({$twin->name})."]);
        }

        $application = Application::create([
            ...collect($data)->except('jobId'),
            'job_opening_id' => $jobId,
            'status' => ApplicationStatus::Nouvelle,
            'source' => TrafficSource::Equipe,
            'last_contact_at' => now(),
        ]);
        AuditLog::record('Candidature saisie', $this->label($application));

        return new ApplicationResource($application);
    }

    public function update(Request $request, Application $application): ApplicationResource
    {
        $status = ApplicationStatus::from($request->validate(['status' => ['required', Rule::enum(ApplicationStatus::class)]])['status']);

        if ($application->status !== $status) {
            AuditLog::record('Statut de la candidature modifié', $this->label($application), $application->status->label(), $status->label());
            $application->update(['status' => $status, 'last_contact_at' => now()]);
        }

        return new ApplicationResource($application);
    }

    public function comment(Request $request, Application $application): ApplicationResource
    {
        $application->comments()->create([
            'user_id' => $request->user()->id,
            'author' => $request->user()->name,
            'text' => $request->validate(['text' => ['required', 'string', 'max:3000']])['text'],
        ]);

        return new ApplicationResource($application->load('comments'));
    }

    /** Suppression sur demande du candidat : réponses, commentaires et CV. */
    public function destroy(Application $application): JsonResponse
    {
        AuditLog::record('Candidature supprimée', $this->label($application));
        $application->delete();

        return response()->json(['deleted' => true]);
    }

    /** Toujours téléchargé, jamais ouvert dans le navigateur : un fichier reçu du public ne s'exécute pas ici. */
    public function cv(Application $application): StreamedResponse
    {
        abort_unless($application->cv_path && Storage::disk(Application::DISK)->exists($application->cv_path), 404);
        AuditLog::record('CV ouvert', $this->label($application));

        return Storage::disk(Application::DISK)->download($application->cv_path, $application->cv_name, ['X-Content-Type-Options' => 'nosniff']);
    }

    private function label(Application $application): string
    {
        return "Candidature n° {$application->id}";
    }
}
