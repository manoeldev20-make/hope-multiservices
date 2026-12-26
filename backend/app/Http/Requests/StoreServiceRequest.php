<?php

namespace App\Http\Requests;

use App\Enums\Brand;
use App\Enums\RequestStatus;
use App\Enums\RequestType;
use App\Enums\TrafficSource;
use App\Rules\PhoneNumber;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Contrôle d'une demande envoyée par le site (BE-05). Messages : lang/{fr,en}/forms.php. */
class StoreServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        app()->setLocale($this->input('locale') === 'en' ? 'en' : 'fr');
    }

    public function rules(): array
    {
        return [
            'type' => ['required', Rule::enum(RequestType::class)],
            'brand' => ['nullable', Rule::enum(Brand::class)],
            'locale' => ['required', Rule::in(['fr', 'en'])],

            'contact' => ['required', 'array'],
            'contact.name' => ['required', 'string', 'max:120'],
            'contact.phone' => ['required', 'string', 'max:40', new PhoneNumber],
            'contact.email' => ['nullable', 'email', 'max:160'],
            'contact.company' => ['nullable', 'string', 'max:160'],

            'answers' => ['present', 'array', 'max:30'],
            'answers.*' => ['array:key,label,value'],
            'answers.*.key' => ['required', 'string', 'max:40', 'alpha_dash:ascii'],
            'answers.*.label' => ['required', 'string', 'max:120'],
            'answers.*.value' => ['required', 'string', 'max:3000'],

            'page' => ['nullable', 'string', 'max:255'],
            'source' => ['nullable', Rule::enum(TrafficSource::class)->except([TrafficSource::Equipe])],
            'utm' => ['nullable', 'array:source,medium,campaign,content,term'],
            'utm.*' => ['nullable', 'string', 'max:120'],

            'consent' => ['accepted'],
            // Piège à robots : champ invisible, toujours vide pour un visiteur (voir isSpam)
            'website' => ['nullable'],
        ];
    }

    public function messages(): array
    {
        return [
            'contact.required' => __('forms.name'),
            'contact.name.required' => __('forms.name'),
            'contact.phone.required' => __('forms.phone'),
            'contact.email.email' => __('forms.email'),
            'consent.accepted' => __('forms.consent'),
            'max' => __('forms.too_long'),
        ];
    }

    public function isSpam(): bool
    {
        return filled($this->input('website'));
    }

    /** Données prêtes à enregistrer. La marque imposée par le formulaire l'emporte sur celle reçue. */
    public function toAttributes(): array
    {
        $data = $this->validated();
        $type = RequestType::from($data['type']);
        $brand = $type->brand() ?? Brand::tryFrom($data['brand'] ?? '') ?? Brand::General;

        return [
            // Une demande Signature reste confidentielle, même envoyée depuis la page Contact
            'type' => $brand === Brand::Signature ? RequestType::Signature : $type,
            'brand' => $brand,
            'status' => RequestStatus::Nouvelle,
            'locale' => $data['locale'],
            'name' => trim($data['contact']['name']),
            'phone' => trim($data['contact']['phone']),
            'email' => $data['contact']['email'] ?? null,
            'company' => $data['contact']['company'] ?? null,
            'answers' => array_values($data['answers']),
            'page' => $data['page'] ?? null,
            'source' => $data['source'] ?? TrafficSource::Direct->value,
            'utm' => array_filter($data['utm'] ?? []) ?: null,
            'consented_at' => now(),
        ];
    }
}
