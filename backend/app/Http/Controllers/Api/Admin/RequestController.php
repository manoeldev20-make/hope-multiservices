<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\RequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\FilterRequests;
use App\Http\Resources\ServiceRequestResource;
use App\Models\AuditLog;
use App\Models\ServiceRequest;
use App\Models\ServiceRequestEntry;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/** Demandes du site : liste, fiche, statut, prise en charge et notes (BE-06). */
class RequestController extends Controller
{
    public function index(FilterRequests $request): AnonymousResourceCollection
    {
        return ServiceRequestResource::collection(
            ServiceRequest::visibleTo($request->user())
                ->matching($request->validated())
                ->with('assignee')
                ->latest('id')
                ->paginate(20),
        );
    }

    /** Toutes les demandes de la période, pour le fichier Excel ou CSV préparé par le tableau de bord. */
    public function export(FilterRequests $request): AnonymousResourceCollection
    {
        $rows = ServiceRequest::visibleTo($request->user())->matching($request->validated())->with('assignee')->oldest('id')->get();
        AuditLog::record('Export des demandes', trans_choice('{0} Aucune ligne|{1} 1 ligne|[2,*] :count lignes', $rows->count()));

        return ServiceRequestResource::collection($rows);
    }

    public function show(Request $request, int $id): ServiceRequestResource
    {
        return $this->resource($this->find($request, $id));
    }

    public function update(Request $request, int $id): ServiceRequestResource
    {
        $status = RequestStatus::from($request->validate(['status' => ['required', Rule::enum(RequestStatus::class)]])['status']);
        $item = $this->find($request, $id);

        if ($item->status !== $status) {
            DB::transaction(function () use ($request, $item, $status) {
                AuditLog::record('Statut de la demande modifié', "Demande {$item->reference}", $item->status->label(), $status->label());
                $item->update(['status' => $status]);
                $item->addHistory("Statut : {$status->label()}", $request->user());
            });
        }

        return $this->resource($item);
    }

    /** La personne connectée prend la demande en charge. */
    public function take(Request $request, int $id): ServiceRequestResource
    {
        $item = $this->find($request, $id);
        $user = $request->user();

        DB::transaction(function () use ($item, $user) {
            AuditLog::record('Demande prise en charge', "Demande {$item->reference}", $item->assignee?->name, $user->name);
            $item->update([
                'assigned_to' => $user->id,
                'status' => $item->status === RequestStatus::Nouvelle ? RequestStatus::EnCours : $item->status,
            ]);
            $item->addHistory('Prise en charge', $user);
        });

        return $this->resource($item);
    }

    public function note(Request $request, int $id): ServiceRequestResource
    {
        $text = $request->validate(['text' => ['required', 'string', 'max:3000']])['text'];
        $item = $this->find($request, $id);
        $item->entries()->create([
            'kind' => ServiceRequestEntry::NOTE,
            'user_id' => $request->user()->id,
            'author' => $request->user()->name,
            'text' => $text,
        ]);

        return $this->resource($item);
    }

    /** Une demande Signature reste « introuvable » pour les rôles non autorisés. */
    private function find(Request $request, int $id): ServiceRequest
    {
        return ServiceRequest::visibleTo($request->user())->findOrFail($id);
    }

    private function resource(ServiceRequest $item): ServiceRequestResource
    {
        return new ServiceRequestResource($item->load(['assignee', 'entries']));
    }
}
