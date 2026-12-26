<?php

namespace App\Http\Resources;

use App\Models\ApplicationComment;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\URL;

/** @mixin \App\Models\Application */
class ApplicationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'jobId' => $this->job_opening_id ? (string) $this->job_opening_id : 'autre',
            'name' => $this->name,
            'phone' => $this->phone,
            'email' => $this->email ?? '',
            'city' => $this->city ?? '',
            'experience' => $this->experience ?? '',
            'languages' => $this->languages ?? '',
            'availability' => $this->availability ?? '',
            'licence' => $this->licence ?? '',
            'message' => $this->message ?? '',
            'cv' => $this->cv_name ?? '',
            // Lien signé, valable 5 minutes, et réservé aux personnes connectées qui ont le droit
            'cvUrl' => $this->cv_path ? URL::temporarySignedRoute('admin.applications.cv', now()->addMinutes(5), ['application' => $this->id], absolute: false) : null,
            'status' => $this->status->value,
            'source' => $this->source->value,
            'createdAt' => $this->created_at->toIso8601String(),
            'lastContact' => $this->last_contact_at->toIso8601String(),
            'comments' => $this->comments->map(fn (ApplicationComment $comment) => [
                'by' => $comment->author,
                'at' => $comment->created_at->toIso8601String(),
                'text' => $comment->text,
            ]),
        ];
    }
}
