<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\JobOpening */
class JobOpeningResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'trade' => $this->trade ?? '',
            'place' => $this->place,
            'contract' => $this->contract,
            'missions' => $this->missions ?? '',
            'profile' => $this->profile ?? '',
            'deadline' => $this->deadline?->toDateString() ?? '',
            'open' => $this->open,
        ];
    }
}
