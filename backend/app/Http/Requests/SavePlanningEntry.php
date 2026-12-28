<?php

namespace App\Http\Requests;

use App\Enums\PlanningType;
use App\Http\Controllers\Api\Admin\ListController;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SavePlanningEntry extends FormRequest
{
    public function rules(): array
    {
        return [
            'kind' => ['required', Rule::in(ListController::PRODUCTS)],
            'product' => ['required', 'string', 'max:80'],
            'unit' => ['required', 'integer', 'between:1,20'],
            'type' => ['required', Rule::enum(PlanningType::class)],
            'start' => ['required', 'date_format:Y-m-d'],
            // Un logement se compte en nuits : le départ est après l'arrivée. Un véhicule peut sortir un seul jour.
            'end' => ['required', 'date_format:Y-m-d', $this->input('kind') === 'logements' ? 'after:start' : 'after_or_equal:start'],
            'name' => ['nullable', 'string', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'reference' => ['nullable', 'string', 'max:40'],
            'note' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'product.required' => 'Choisissez le logement ou le véhicule.',
            'start.*' => 'Choisissez la première date.',
            'end.after' => 'Le départ doit être après l\'arrivée.',
            'end.after_or_equal' => 'La fin ne peut pas être avant le début.',
            'end.*' => 'Choisissez la dernière date.',
        ];
    }

    /** Colonnes de planning_entries. */
    public function columns(): array
    {
        $data = $this->validated();

        return [
            'kind' => $data['kind'], 'product_id' => $data['product'], 'unit' => $data['unit'], 'type' => $data['type'],
            'starts_on' => $data['start'], 'ends_on' => $data['end'],
            'name' => $data['name'] ?? null, 'phone' => $data['phone'] ?? null,
            'reference' => $data['reference'] ?? null, 'note' => $data['note'] ?? null,
        ];
    }
}
