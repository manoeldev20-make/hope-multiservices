<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SavePlanningEntry;
use App\Models\AuditLog;
use App\Models\PlanningEntry;
use App\Models\ProductInfo;
use App\Models\SiteContent;
use App\Services\SiteCatalogue;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/** Planning des logements et des véhicules du catalogue : qui est pris, et quand. */
class PlanningController extends Controller
{
    private const MAX_DAYS = 800;

    public function __construct(private SiteCatalogue $catalogue) {}

    public function index(Request $request): JsonResponse
    {
        $range = $request->validate(['from' => ['required', 'date_format:Y-m-d'], 'to' => ['required', 'date_format:Y-m-d', 'after:from']]);
        $to = Carbon::parse($range['to'])->min(Carbon::parse($range['from'])->addDays(self::MAX_DAYS));

        return response()->json([
            'data' => PlanningEntry::with('user')->whereDate('ends_on', '>=', $range['from'])->whereDate('starts_on', '<=', $to)->orderBy('starts_on')->get()->map($this->resource(...)),
            'products' => $this->products(),
        ]);
    }

    public function store(SavePlanningEntry $request): JsonResponse
    {
        $entry = $this->save(new PlanningEntry([...$request->columns(), 'user_id' => $request->user()->id]));
        AuditLog::record('Planning : dates prises', $this->productName($entry), null, $entry->summary());

        return response()->json(['data' => $this->resource($entry)], 201);
    }

    public function update(SavePlanningEntry $request, PlanningEntry $entry): JsonResponse
    {
        $before = $entry->summary();
        $from = $this->productName($entry);
        $this->save($entry->fill($request->columns()));
        if ($entry->wasChanged()) {
            $to = $this->productName($entry);
            AuditLog::record('Planning : dates modifiées', $to, $from === $to ? $before : "{$before}, {$from}", $entry->summary());
        }

        return response()->json(['data' => $this->resource($entry)]);
    }

    public function destroy(PlanningEntry $entry): JsonResponse
    {
        AuditLog::record('Planning : dates libérées', $this->productName($entry), $entry->summary());
        $entry->delete();

        return response()->json(['deleted' => true]);
    }

    /** Enregistre si les dates sont libres. Le bien est réservé le temps du contrôle : pas de double réservation. */
    private function save(PlanningEntry $entry): PlanningEntry
    {
        return DB::transaction(function () use ($entry) {
            $product = $this->products()->firstWhere(fn (array $p) => $p['kind'] === $entry->kind && $p['id'] === $entry->product_id);
            if (! $product) {
                throw ValidationException::withMessages(['product' => 'Ce logement ou ce véhicule n\'existe plus. Rechargez la page.']);
            }
            $key = ['kind' => $entry->kind, 'product_id' => $entry->product_id];
            ProductInfo::firstOrCreate($key);
            ProductInfo::where($key)->lockForUpdate()->first();
            if ($taken = PlanningEntry::overlapping($entry)->first()) {
                throw ValidationException::withMessages(['start' => "Dates déjà prises pour {$product['name']} : {$taken->summary()}."]);
            }
            $entry->save();

            return $entry;
        });
    }

    private function products()
    {
        $infos = ProductInfo::all()->keyBy(fn (ProductInfo $info) => "{$info->kind}:{$info->product_id}");

        return collect(ListController::PRODUCTS)->flatMap(function (string $kind) use ($infos) {
            $list = $this->catalogue->list($kind);
            $items = SiteContent::firstWhere('key', $list['field']['key'])?->value ?? $list['value'];

            return array_map(fn (array $item) => [
                'kind' => $kind,
                'id' => $item['id'],
                'name' => $item['title']['fr'],
                'area' => $item['area'],
                'price' => $item['price'] ?? null,
                'image' => $item['image'] ?? null,
                'contain' => $item['contain'] ?? false,
                'off' => $item['off'] ?? false,
                'units' => $infos->get("{$kind}:{$item['id']}")?->units ?? 1,
                'plate' => $infos->get("{$kind}:{$item['id']}")?->plate,
            ], $items);
        });
    }

    private function productName(PlanningEntry $entry): string
    {
        $product = $this->products()->firstWhere(fn (array $p) => $p['kind'] === $entry->kind && $p['id'] === $entry->product_id);

        return ($product['name'] ?? $entry->product_id).(($product['units'] ?? 1) > 1 ? " n° {$entry->unit}" : '');
    }

    private function resource(PlanningEntry $entry): array
    {
        return [
            'id' => $entry->id,
            'kind' => $entry->kind,
            'product' => $entry->product_id,
            'unit' => $entry->unit,
            'type' => $entry->type->value,
            'start' => $entry->starts_on->format('Y-m-d'),
            'end' => $entry->ends_on->format('Y-m-d'),
            ...$entry->only(['name', 'phone', 'reference', 'note']),
            'by' => $entry->user?->name,
            'updatedAt' => $entry->updated_at->toIso8601String(),
        ];
    }
}
