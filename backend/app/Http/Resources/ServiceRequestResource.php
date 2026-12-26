<?php

namespace App\Http\Resources;

use App\Models\ServiceRequestEntry;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\ServiceRequest */
class ServiceRequestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $entries = fn (string $kind) => $this->whenLoaded('entries', fn () => $this->entries
            ->where('kind', $kind)
            ->map(fn (ServiceRequestEntry $entry) => [
                'by' => $entry->author,
                'at' => $entry->created_at->toIso8601String(),
                'text' => $entry->text,
            ])
            ->values());

        return [
            'id' => $this->id,
            'ref' => $this->reference,
            'type' => $this->type->value,
            'brand' => $this->brand->value,
            'status' => $this->status->value,
            'locale' => $this->locale,
            'name' => $this->name,
            'phone' => $this->phone,
            'email' => $this->email,
            'company' => $this->company,
            'answers' => $this->answers,
            'source' => $this->source->value,
            'page' => $this->page,
            'utm' => $this->utm ? implode(' / ', $this->utm) : null,
            'assignedTo' => $this->assignee?->only('id', 'name'),
            'createdAt' => $this->created_at->toIso8601String(),
            'notes' => $entries(ServiceRequestEntry::NOTE),
            'history' => $entries(ServiceRequestEntry::HISTORY),
        ];
    }
}
