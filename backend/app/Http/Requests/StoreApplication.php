<?php

namespace App\Http\Requests;

use App\Enums\TrafficSource;
use App\Models\JobOpening;
use App\Rules\PhoneNumber;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Candidature envoyée par la page « Nous rejoindre », avec ou sans CV. Messages : lang/{fr,en}/forms.php. */
class StoreApplication extends FormRequest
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
            'job' => ['nullable', 'string', 'max:80'],
            'locale' => ['required', Rule::in(['fr', 'en'])],
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:40', new PhoneNumber],
            'email' => ['nullable', 'email', 'max:160'],
            'city' => ['nullable', 'string', 'max:120'],
            'experience' => ['nullable', 'string', 'max:60'],
            'languages' => ['nullable', 'string', 'max:200'],
            'availability' => ['nullable', 'string', 'max:200'],
            'licence' => ['nullable', 'string', 'max:120'],
            'message' => ['nullable', 'string', 'max:3000'],
            // Le contenu du fichier est vérifié, pas seulement son nom
            'cv' => ['nullable', 'file', 'max:5120', 'mimes:pdf,doc,docx,jpg,jpeg,png,webp,heic'],
            'page' => ['nullable', 'string', 'max:255'],
            'source' => ['nullable', Rule::enum(TrafficSource::class)->except([TrafficSource::Equipe])],
            'utm' => ['nullable', 'array:source,medium,campaign,content,term'],
            'utm.*' => ['nullable', 'string', 'max:120'],
            'consent' => ['accepted'],
            'website' => ['nullable'], // piège à robots, voir isSpam
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => __('forms.name'),
            'phone.required' => __('forms.phone'),
            'email.email' => __('forms.email'),
            'consent.accepted' => __('forms.consent'),
            'cv.*' => __('forms.cv'),
            'max' => __('forms.too_long'),
        ];
    }

    public function isSpam(): bool
    {
        return filled($this->input('website'));
    }

    /** Un poste fermé ou inconnu devient une candidature spontanée : on ne perd personne. */
    public function toAttributes(): array
    {
        $data = $this->safe()->except(['job', 'cv', 'consent', 'website']);

        return [
            ...$data,
            'job_opening_id' => JobOpening::published()->where('slug', $this->input('job'))->value('id'),
            'source' => $data['source'] ?? TrafficSource::Direct->value,
            'utm' => array_filter($data['utm'] ?? []) ?: null,
            'consented_at' => now(),
            'last_contact_at' => now(),
        ];
    }
}
