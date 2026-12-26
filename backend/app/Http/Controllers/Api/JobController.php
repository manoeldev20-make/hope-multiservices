<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\JobOpeningResource;
use App\Models\JobOpening;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Postes publiés, pour le site. */
class JobController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return JobOpeningResource::collection(JobOpening::published()->orderBy('id')->get());
    }

    public function show(string $slug): JobOpeningResource
    {
        return new JobOpeningResource(JobOpening::published()->where('slug', $slug)->firstOrFail());
    }
}
