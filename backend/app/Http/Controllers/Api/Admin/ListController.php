<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\PlanningEntry;
use App\Models\ProductInfo;
use App\Models\SiteContent;
use App\Services\ContentCleaner;
use App\Services\SiteCatalogue;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Logements, véhicules et pop-up du site, modifiés un par un (champs : database/contenus/listes).
 * La liste entière est enregistrée dans site_contents, comme les autres contenus : le site la lit telle quelle.
 */
class ListController extends Controller
{
    /** Listes du catalogue : elles ont des informations internes et une place au planning. */
    public const PRODUCTS = ['logements', 'vehicules'];

    private const NAMES = ['logements' => 'Logement', 'vehicules' => 'Véhicule', 'popups' => 'Pop-up'];

    private const MAX = 100;

    public function __construct(private SiteCatalogue $catalogue, private ContentCleaner $cleaner) {}

    public function index(string $name): JsonResponse
    {
        $list = $this->list($name);

        return response()->json([
            'data' => $this->withInfos($name, $this->items($list)),
            'fields' => $list['field']['fields'],
            'blank' => $list['field']['blank'],
            'path' => $list['path'],
            'site' => config('hope.site_url'),
        ]);
    }

    public function store(Request $request, string $name): JsonResponse
    {
        $list = $this->list($name);
        [$item, $infos] = $this->read($request, $list);

        return $this->change($request, $list, function (array $items) use ($name, $item, $infos) {
            if (count($items) >= self::MAX) {
                throw ValidationException::withMessages(['title' => 'La liste est pleine : supprimez un élément avant d\'en ajouter un.']);
            }
            // Adresse de la page sur le site : tirée du nom, jamais modifiée ensuite
            $base = Str::limit(Str::slug($item['title']['fr']), 60, '') ?: 'nouveau';
            $item['id'] = $base;
            for ($n = 2; in_array($item['id'], array_column($items, 'id'), true); $n++) {
                $item['id'] = "{$base}-{$n}";
            }
            $this->saveInfos($name, $item['id'], $infos);
            AuditLog::record(self::NAMES[$name].' ajouté', $item['title']['fr'], null, $this->state($item));

            return [...$items, $item];
        }, 201);
    }

    public function update(Request $request, string $name, string $id): JsonResponse
    {
        $list = $this->list($name);
        [$item, $infos] = $this->read($request, $list);

        return $this->change($request, $list, function (array $items) use ($name, $id, $item, $infos) {
            $at = $this->position($items, $id);
            $item['id'] = $id;
            $this->saveInfos($name, $id, $infos);
            AuditLog::record(self::NAMES[$name].' modifié', $item['title']['fr'], $this->state($items[$at]), $this->state($item));
            $items[$at] = $item;

            return $items;
        });
    }

    public function destroy(Request $request, string $name, string $id): JsonResponse
    {
        return $this->change($request, $this->list($name), function (array $items) use ($name, $id) {
            $at = $this->position($items, $id);
            $product = ['kind' => $name, 'product_id' => $id];
            if (PlanningEntry::where($product)->whereDate('ends_on', '>=', today())->exists()) {
                throw ValidationException::withMessages(['id' => 'Des dates à venir sont prises au planning. Libérez-les, ou masquez ce bien au lieu de le supprimer.']);
            }
            ProductInfo::where($product)->delete();
            AuditLog::record(self::NAMES[$name].' supprimé', $items[$at]['title']['fr'], $this->state($items[$at]));
            unset($items[$at]);

            return array_values($items);
        });
    }

    /** ids : tous les éléments, dans le nouvel ordre. */
    public function order(Request $request, string $name): JsonResponse
    {
        $ids = $request->validate(['ids' => ['required', 'array', 'max:'.self::MAX], 'ids.*' => ['string', 'distinct']])['ids'];

        return $this->change($request, $this->list($name), function (array $items) use ($ids, $name) {
            $byId = array_column($items, null, 'id');
            if (count($ids) !== count($byId) || array_diff($ids, array_keys($byId))) {
                throw ValidationException::withMessages(['ids' => 'La liste a changé depuis l\'ouverture de cet écran. Rechargez la page.']);
            }
            AuditLog::record('Ordre modifié', self::NAMES[$name].'s');

            return array_map(fn (string $id) => $byId[$id], $ids);
        });
    }

    /** Affiche ou masque plusieurs éléments d'un coup. */
    public function visibility(Request $request, string $name): JsonResponse
    {
        $data = $request->validate(['ids' => ['required', 'array', 'max:'.self::MAX], 'ids.*' => ['string', 'distinct'], 'off' => ['required', 'boolean']]);

        return $this->change($request, $this->list($name), function (array $items) use ($data, $name) {
            foreach ($data['ids'] as $id) {
                $at = $this->position($items, $id);
                $before = $this->state($items[$at]);
                $items[$at] = $data['off'] ? [...$items[$at], 'off' => true] : Arr::except($items[$at], 'off');
                if ($before !== $after = $this->state($items[$at])) {
                    AuditLog::record(self::NAMES[$name].($data['off'] ? ' masqué' : ' affiché'), $items[$at]['title']['fr'], $before, $after);
                }
            }

            return $items;
        });
    }

    /** Écran Tarifs : prices = { identifiant : { price, driverPrice? } }. */
    public function prices(Request $request, string $name): JsonResponse
    {
        abort_unless(in_array($name, self::PRODUCTS, true), 404);
        $list = $this->catalogue->list($name);
        $fields = Arr::where($list['field']['fields'], fn (array $field) => in_array($field['key'], ['price', 'driverPrice'], true));
        $prices = $request->validate(['prices' => ['required', 'array', 'max:'.self::MAX], 'prices.*' => ['array']])['prices'];

        return $this->change($request, $list, function (array $items) use ($prices, $fields, $list) {
            foreach ($prices as $id => $given) {
                $at = $this->position($items, (string) $id);
                $title = $items[$at]['title']['fr'];
                $before = $this->state($items[$at]);
                foreach ($fields as $field) {
                    if (array_key_exists($field['key'], $given)) {
                        $items[$at][$field['key']] = $this->cleaner->clean($list['field']['key'], [...$field, 'label' => "{$title}, {$field['label']}"], $given[$field['key']]);
                    }
                }
                if ($before !== $after = $this->state($items[$at])) {
                    AuditLog::record('Prix modifié', $title, $before, $after);
                }
            }

            return $items;
        });
    }

    /** Liste demandée, si le rôle permet de la modifier. */
    private function list(string $name): array
    {
        $list = $this->catalogue->list($name);
        Gate::authorize($list['right']);

        return $list;
    }

    /** Éléments publiés, ou ceux de départ tant que rien n'a été modifié. */
    private function items(array $list): array
    {
        return SiteContent::firstWhere('key', $list['field']['key'])?->value ?? $list['value'];
    }

    /** Applique une modification à la liste enregistrée ; deux personnes à la fois : l'une après l'autre. */
    private function change(Request $request, array $list, Closure $edit, int $status = 200): JsonResponse
    {
        DB::transaction(function () use ($request, $list, $edit) {
            SiteContent::firstOrCreate(['key' => $list['field']['key']], ['value' => $list['value']]);
            $content = SiteContent::where('key', $list['field']['key'])->lockForUpdate()->sole();
            $content->update(['value' => $edit($content->value), 'user_id' => $request->user()->id]);
        });

        return response()->json(['data' => $this->withInfos($list['id'], $this->items($list))], $status);
    }

    private function position(array $items, string $id): int
    {
        $at = array_search($id, array_column($items, 'id'), true);

        return $at === false ? abort(404) : $at;
    }

    /** @return array{array, array} élément contrôlé, informations internes */
    private function read(Request $request, array $list): array
    {
        $rules = [
            'internal' => ['array'],
            'internal.units' => ['integer', 'between:1,20'],
            'internal.plate' => ['nullable', 'string', 'max:120'],
            'internal.partner' => ['nullable', 'string', 'max:160'],
            'internal.note' => ['nullable', 'string', 'max:2000'],
        ];
        $infos = $request->validate($rules, ['internal.units.*' => 'Exemplaires : écrivez un nombre entre 1 et 20.'])['internal'] ?? [];

        return [$this->cleaner->item($list['field']['key'], $list['field'], $request->all()), $infos];
    }

    private function saveInfos(string $name, string $id, array $infos): void
    {
        if (in_array($name, self::PRODUCTS, true)) {
            ProductInfo::updateOrCreate(['kind' => $name, 'product_id' => $id], [...ProductInfo::DEFAULTS, ...$infos]);
        }
    }

    private function withInfos(string $name, array $items): array
    {
        if (! in_array($name, self::PRODUCTS, true)) {
            return $items;
        }
        $infos = ProductInfo::where('kind', $name)->get()->keyBy('product_id');

        return array_map(fn (array $item) => [...$item, 'internal' => $infos->get($item['id'])?->only(array_keys(ProductInfo::DEFAULTS)) ?? ProductInfo::DEFAULTS], $items);
    }

    /** Résumé pour le journal : « Publié, 50 000 FCFA ». */
    private function state(array $item): string
    {
        $money = fn (string $key, string $label) => isset($item[$key]) ? $label.number_format($item[$key], 0, ',', ' ').' FCFA' : null;

        return implode(', ', array_filter([empty($item['off']) ? 'Publié' : 'Masqué', $money('price', ''), $money('driverPrice', 'avec chauffeur ')]));
    }
}
