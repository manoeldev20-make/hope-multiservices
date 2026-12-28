<?php

namespace App\Services;

use App\Models\Media;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

/** Contrôle une valeur envoyée par le tableau de bord selon le type du champ (SiteCatalogue). */
class ContentCleaner
{
    private const MAX_ITEMS = 100;

    /** @throws ValidationException */
    public function clean(string $key, array $field, mixed $value): mixed
    {
        $refuse = fn (string $message) => throw ValidationException::withMessages([$key => $message]);
        $label = $field['label'];

        if ($value === null) {
            return ($field['optional'] ?? false) || ($field['type'] === 'image' && ! ($field['required'] ?? false)) ? null : $refuse("« {$label} » est vide : ce champ est à remplir.");
        }

        return match ($field['type']) {
            'text' => $this->text($value, 400) ?? $refuse("« {$label} » : 400 caractères au plus."),
            'long' => $this->text($value, 6000) ?? $refuse("« {$label} » : 6 000 caractères au plus."),
            'lines' => $this->lines($value) ?? (($field['optional'] ?? false) && $value === [] ? null : $refuse("« {$label} » : écrivez au moins une ligne, de 400 caractères au plus.")),
            'number' => is_int($value) && $value >= 0 && $value <= 1_000_000_000 ? $value : $refuse("« {$label} » : écrivez un nombre entier."),
            'bool' => is_bool($value) ? $value : $refuse("« {$label} » : réponse non reconnue."),
            'date' => $this->passes($value, 'date_format:Y-m-d') ? $value : $refuse("« {$label} » : date non reconnue."),
            'url' => $this->passes($value, 'url:http,https|max:400') ? $value : $refuse("« {$label} » : l'adresse doit commencer par https://."),
            'image' => is_string($value) && preg_match(Media::PATTERN, $value) ? $value : $refuse("« {$label} » : photo non reconnue."),
            'select' => in_array($value, array_column($field['options'], 'value'), true) ? $value : $refuse("« {$label} » : choix non reconnu."),
            'multi' => $this->choices($value, $field) ?: $refuse("« {$label} » : choisissez au moins une réponse."),
            'price' => $this->price($key, $field, $value) ?? $refuse("« {$label} » : écrivez un montant entier en FCFA, et choisissez une unité de la liste."),
            'list' => $this->items($key, $field, $value),
        };
    }

    private function text(mixed $value, int $max): ?string
    {
        return is_string($value) && mb_strlen($value) <= $max ? $value : null;
    }

    /** Lignes remplies, ou null si la liste est vide ou refusée. */
    private function lines(mixed $value): ?array
    {
        $lines = is_array($value) ? array_values(array_filter($value, fn ($line) => $line !== null && $line !== '')) : [];
        $refused = count($lines) > self::MAX_ITEMS || array_filter($lines, fn ($line) => $this->text($line, 400) === null);

        return $refused || ! $lines ? null : $lines;
    }

    private function choices(mixed $value, array $field): array
    {
        return is_array($value) ? array_values(array_intersect(array_column($field['options'], 'value'), $value)) : [];
    }

    /** Prix d'une prestation : montant et unité, ou texte libre à la place. */
    private function price(string $key, array $field, mixed $value): ?array
    {
        $price = is_array($value) ? $value['price'] ?? null : false;
        $unit = $value['unit'] ?? null;
        if (($price !== null && (! is_int($price) || $price < 0 || $price > 1_000_000_000)) || ($unit !== null && ! in_array($unit, array_column($field['units'], 'value'), true))) {
            return null;
        }
        $texts = [];
        foreach (['fr', 'en'] as $lang) {
            $texts[$lang] = $this->clean($key, ['type' => 'text', 'label' => $field['label'], 'optional' => true], $value['text'][$lang] ?? null);
        }

        return ['price' => $price, 'unit' => $unit, 'from' => ($value['from'] ?? null) === true, 'text' => array_filter($texts) ? $texts : null];
    }

    private function passes(mixed $value, string $rule): bool
    {
        return is_string($value) && Validator::make(['v' => $value], ['v' => $rule])->passes();
    }

    private function items(string $key, array $field, mixed $value): array
    {
        if (! is_array($value) || ! array_is_list($value) || count($value) > self::MAX_ITEMS) {
            throw ValidationException::withMessages([$key => "« {$field['label']} » : liste non reconnue."]);
        }

        return array_map(fn (int $i, mixed $item) => $this->item($key, $field, $item, "{$field['label']}, ligne ".($i + 1).', '), array_keys($value), $value);
    }

    /**
     * Un élément de liste, reconstruit avec les seules propriétés connues. $prefix : début des messages d'erreur.
     *
     * @throws ValidationException
     */
    public function item(string $key, array $field, mixed $item, string $prefix = ''): array
    {
        // Questions et réponses : une liste par langue, l'anglais peut attendre sa traduction
        $split = isset($field['keys']);
        $clean = [];
        foreach ($field['fields'] as $sub) {
            $given = is_array($item) ? ($item[$sub['key']] ?? null) : null;
            $place = ['label' => $prefix.$sub['label']];
            if (($sub['i18n'] ?? false) && ! $split) {
                foreach (['fr', 'en'] as $lang) {
                    $one = [...$sub, ...$place, 'optional' => ($sub['optional'] ?? false) || $lang === 'en'];
                    $clean[$sub['key']][$lang] = $this->clean($key, $one, is_array($given) ? ($given[$lang] ?? null) : null);
                }
            } elseif ($sub['type'] === 'bool') {
                if ($given === true) {
                    $clean[$sub['key']] = true;
                }
            } else {
                $optional = ($sub['optional'] ?? false) || ($split && $field['lang'] === 'en');
                $clean[$sub['key']] = $this->clean($key, [...$sub, ...$place, 'optional' => $optional], $given);
            }
        }
        foreach ($field['keep'] as $name) {
            if (is_array($item) && isset($item[$name]) && is_scalar($item[$name]) && strlen((string) $item[$name]) <= 120) {
                $clean[$name] = $item[$name];
            }
        }

        return $clean;
    }
}
