<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\JobOpeningResource;
use App\Models\AuditLog;
use App\Models\JobOpening;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Postes : créer, modifier, publier ou fermer. */
class JobController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return JobOpeningResource::collection(JobOpening::orderBy('id')->get());
    }

    public function store(Request $request): JobOpeningResource
    {
        $job = JobOpening::create($this->validated($request));
        AuditLog::record('Poste créé', $job->title, null, $this->state($job));

        return new JobOpeningResource($job);
    }

    public function update(Request $request, JobOpening $job): JobOpeningResource
    {
        $before = $this->state($job);
        $job->fill($this->validated($request));

        if ($job->isDirty()) {
            AuditLog::record($job->isDirty('open') ? ($job->open ? 'Poste publié' : 'Poste fermé') : 'Poste modifié', $job->title, $before, $this->state($job));
            $job->save();
        }

        return new JobOpeningResource($job);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'trade' => ['nullable', 'string', 'max:80'],
            'place' => ['required', 'string', 'max:120'],
            'contract' => ['required', 'string', 'max:120'],
            'missions' => ['nullable', 'string', 'max:5000'],
            'profile' => ['nullable', 'string', 'max:5000'],
            'deadline' => ['nullable', 'date_format:Y-m-d'],
            'open' => ['required', 'boolean'],
        ]);
    }

    private function state(JobOpening $job): string
    {
        return $job->open ? 'Publié' : 'Fermé';
    }
}
