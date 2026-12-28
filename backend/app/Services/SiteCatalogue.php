<?php

namespace App\Services;

use Illuminate\Support\Collection;

/**
 * Ce que l'équipe peut modifier sur le site : un fichier par page dans database/contenus/pages,
 * avec ses sections, ses champs et leurs valeurs de départ. Une clé absente d'ici est refusée.
 * Les listes qui ont leur propre écran (logements, véhicules, pop-up) sont dans database/contenus/listes.
 */
class SiteCatalogue
{
    private ?Collection $pages = null;

    /**
     * Pages par identifiant, dans l'ordre d'affichage. Une page peut avoir son propre écran (screen) et son propre
     * droit (right) : les tarifs. Par défaut, elle se modifie dans « Contenus du site ».
     *
     * @return Collection<string, array>
     */
    public function pages(): Collection
    {
        return $this->pages ??= collect(glob(database_path('contenus/pages/*.json')))->map($this->read(...))->keyBy('id');
    }

    /** Liste gérée élément par élément : { id, right, path, field, value : éléments de départ }. */
    public function list(string $id): array
    {
        $file = database_path('contenus/listes/'.basename($id).'.json');

        return is_file($file) ? $this->read($file) : abort(404);
    }

    private function read(string $file): array
    {
        return json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);
    }

    public function page(string $id): array
    {
        return $this->pages()->get($id) ?? abort(404);
    }

    /** @return array<string, array> champ de chaque clé de la page ; « lang » : langue d'un texte bilingue */
    public function fields(array $page): array
    {
        $fields = [];
        foreach ($page['photos'] as $photo) {
            $fields[$photo['key']] = ['type' => 'image', 'label' => $photo['label']];
        }
        foreach ($page['sections'] as $section) {
            foreach ($section['fields'] as $field) {
                $label = implode(', ', array_filter([$section['label'], $field['group'] ?? null, $field['label']]));
                foreach (isset($field['key']) ? ['' => $field['key']] : $field['keys'] as $lang => $key) {
                    $fields[$key] = [...$field, 'label' => $label, 'lang' => $lang];
                }
            }
        }

        return $fields;
    }
}
