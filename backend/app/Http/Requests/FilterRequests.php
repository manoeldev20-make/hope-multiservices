<?php

namespace App\Http\Requests;

use App\Enums\Brand;
use App\Enums\RequestStatus;
use App\Enums\RequestType;
use App\Enums\TrafficSource;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Filtres des demandes : liste et export. */
class FilterRequests extends FormRequest
{
    public function rules(): array
    {
        return [
            'brand' => ['nullable', Rule::enum(Brand::class)],
            'type' => ['nullable', Rule::enum(RequestType::class)],
            'status' => ['nullable', Rule::enum(RequestStatus::class)],
            'source' => ['nullable', Rule::enum(TrafficSource::class)],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d'],
            'search' => ['nullable', 'string', 'max:100'],
        ];
    }
}
