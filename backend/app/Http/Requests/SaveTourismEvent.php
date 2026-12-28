<?php

namespace App\Http\Requests;

use App\Models\Media;
use App\Models\TourismEvent;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Événement de la page Tourisme : textes FR et EN, dates, bandeau, temps forts, programme, photos. */
class SaveTourismEvent extends FormRequest
{
    public function rules(): array
    {
        $photo = ['nullable', 'string', 'regex:'.Media::PATTERN];
        $day = ['nullable', 'date_format:Y-m-d'];

        return [
            ...$this->both('name', 120, true), ...$this->both('place', 160, true), ...$this->both('period', 120), ...$this->both('text', 600, true),
            'visible' => ['required', 'boolean'],
            'featured' => ['required', 'boolean'],
            'month' => ['required', 'integer', 'between:1,12'],
            'start' => [...$day, 'required_with:end', Rule::requiredIf($this->boolean('featured'))],
            'end' => [...$day, 'after_or_equal:start'],
            'lead' => ['required', 'integer', 'between:0,365'],
            'source' => ['nullable', 'url:http,https', 'max:400'],
            'image' => $photo,
            'icon' => ['nullable', 'string', 'alpha', 'max:40'],
            'ambiance' => ['required', Rule::in(TourismEvent::AMBIANCES)],

            'hero' => ['nullable', 'array'],
            'hero.image' => $photo,
            'hero.countdown' => ['boolean'],
            ...$this->both('hero.badge', 120), ...$this->both('hero.title', 120), ...$this->both('hero.highlight', 120), ...$this->both('hero.text', 400), ...$this->both('hero.alt', 300),
            ...$this->both('hero.cta', 60), ...$this->both('hero.message', 300), ...$this->both('hero.countdownLabel', 80), ...$this->both('hero.live', 160),

            'highlights' => ['nullable', 'array'],
            ...$this->both('highlights.eyebrow', 120), ...$this->both('highlights.title', 120), ...$this->both('highlights.highlight', 120), ...$this->both('highlights.link', 120),
            'highlights.items' => ['array', 'max:8'],
            'highlights.items.*.image' => $photo,
            'highlights.items.*.icon' => ['nullable', 'string', 'alpha', 'max:40'],
            ...$this->both('highlights.items.*.title', 120, true), ...$this->both('highlights.items.*.text', 400, true),
            ...$this->both('highlights.items.*.tag', 60), ...$this->both('highlights.items.*.place', 120), ...$this->both('highlights.items.*.alt', 300),

            'program' => ['nullable', 'array'],
            'program.official' => ['nullable', 'string', 'max:40'],
            ...$this->both('program.eyebrow', 120), ...$this->both('program.title', 120), ...$this->both('program.highlight', 120), ...$this->both('program.text', 400),
            'program.days' => ['array', 'max:31'],
            'program.days.*.date' => ['required', 'date_format:Y-m-d', 'distinct'],
            'program.days.*.items' => ['required', 'array', 'min:1', 'max:40'],
            'program.days.*.items.*.time' => ['required', 'string', 'max:40'],
            ...$this->both('program.days.*.items.*.title', 160, true), ...$this->both('program.days.*.items.*.place', 160), ...$this->both('program.days.*.items.*.text', 400),

            'gallery' => ['array', 'max:20'],
            'gallery.*' => ['required', 'string', 'regex:'.Media::PATTERN],
        ];
    }

    /** Texte bilingue : le français peut être obligatoire, l'anglais reprend le français s'il manque. */
    private function both(string $name, int $max, bool $required = false): array
    {
        return [
            $name => [$required ? 'required' : 'nullable', 'array'],
            "{$name}.fr" => [$required ? 'required' : 'nullable', 'string', "max:{$max}"],
            "{$name}.en" => ['nullable', 'string', "max:{$max}"],
        ];
    }

    public function messages(): array
    {
        return [
            'start.required' => 'Un événement à la une a besoin d\'une date de début.',
            'start.required_with' => 'Indiquez la date de début.',
            'end.after_or_equal' => 'La date de fin doit suivre la date de début.',
            'source.url' => 'L\'adresse du site officiel doit commencer par https://.',
            'lead.*' => 'Indiquez un nombre de jours entre 0 et 365.',
            'name.*' => 'Indiquez le nom de l\'événement en français.',
            'place.*' => 'Indiquez le lieu en français.',
            'text.*' => 'Écrivez une courte présentation en français (600 caractères au plus).',
            'highlights.items.*.title.*' => 'Chaque temps fort a besoin d\'un titre en français.',
            'highlights.items.*.text.*' => 'Chaque temps fort a besoin d\'un texte en français.',
            'program.days.*.date.distinct' => 'Deux jours du programme ont la même date.',
            'program.days.*.date.*' => 'Chaque jour du programme a besoin d\'une date.',
            'program.days.*.items.required' => 'Chaque jour du programme a besoin d\'au moins un rendez-vous.',
            'program.days.*.items.min' => 'Chaque jour du programme a besoin d\'au moins un rendez-vous.',
            'program.days.*.items.*.time.*' => 'Chaque rendez-vous du programme a besoin d\'un horaire.',
            'program.days.*.items.*.title.*' => 'Chaque rendez-vous du programme a besoin d\'un titre en français.',
            'max' => 'Un des textes est trop long, ou une liste a trop d\'éléments.',
            'regex' => 'Photo non reconnue. Envoyez-la de nouveau.',
        ];
    }
}
