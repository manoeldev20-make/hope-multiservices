<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Ligne d'historique ou note interne d'une demande. */
class ServiceRequestEntry extends Model
{
    public const HISTORY = 'historique';

    public const NOTE = 'note';

    protected $fillable = ['user_id', 'author', 'kind', 'text'];

    public function serviceRequest(): BelongsTo
    {
        return $this->belongsTo(ServiceRequest::class);
    }
}
