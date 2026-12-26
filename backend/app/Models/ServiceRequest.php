<?php

namespace App\Models;

use App\Enums\Brand;
use App\Enums\Permission;
use App\Enums\RequestStatus;
use App\Enums\RequestType;
use App\Enums\TrafficSource;
use App\Models\Concerns\ReceivedBetween;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Demande envoyée par un formulaire du site (devis, contact, guide…). */
class ServiceRequest extends Model
{
    use HasFactory, ReceivedBetween;

    protected $fillable = [
        'reference', 'type', 'brand', 'status', 'locale',
        'name', 'phone', 'email', 'company',
        'answers', 'page', 'source', 'utm', 'assigned_to', 'consented_at',
    ];

    protected function casts(): array
    {
        return [
            'type' => RequestType::class,
            'brand' => Brand::class,
            'status' => RequestStatus::class,
            'source' => TrafficSource::class,
            'answers' => 'array',
            'utm' => 'array',
            'consented_at' => 'datetime',
        ];
    }

    public function entries(): HasMany
    {
        return $this->hasMany(ServiceRequestEntry::class);
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    /** Les demandes Signature ne sont visibles que des rôles autorisés (BE-07). */
    public function isConfidential(): bool
    {
        return $this->brand === Brand::Signature;
    }

    /** À appliquer à toute lecture faite pour une personne de l'équipe. */
    public function scopeVisibleTo(Builder $query, User $user): void
    {
        if (! $user->allows(Permission::SeeSignature)) {
            $query->where('brand', '!=', Brand::Signature->value);
        }
    }

    /** Filtres de la liste et de l'export. */
    public function scopeMatching(Builder $query, array $filters): void
    {
        foreach (['brand', 'type', 'status', 'source'] as $column) {
            $query->when($filters[$column] ?? null, fn (Builder $q, string $value) => $q->where($column, $value));
        }

        $query->receivedBetween($filters['from'] ?? null, $filters['to'] ?? null);

        $query->when($filters['search'] ?? null, function (Builder $q, string $search) {
            $digits = preg_replace('/\D/', '', $search);
            $q->where(fn (Builder $any) => $any
                ->whereAny(['name', 'company', 'email', 'reference'], 'like', "%{$search}%")
                ->when(strlen($digits) >= 4, fn (Builder $phone) => $phone
                    ->orWhereRaw("replace(replace(replace(phone, ' ', ''), '.', ''), '-', '') like ?", ["%{$digits}%"])));
        });
    }

    public function addHistory(string $text, ?User $by = null): ServiceRequestEntry
    {
        return $this->entries()->create([
            'kind' => ServiceRequestEntry::HISTORY,
            'user_id' => $by?->id,
            'author' => $by?->name ?? 'Site',
            'text' => $text,
        ]);
    }
}
