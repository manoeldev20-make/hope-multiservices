<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

/** Journal des actions de l'équipe (BE-34) : on y ajoute des lignes, on ne les modifie jamais. */
class AuditLog extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['user_id', 'author', 'action', 'object', 'before', 'after'];

    public static function record(string $action, string $object, ?string $before = null, ?string $after = null): void
    {
        self::create([
            'user_id' => Auth::id(),
            'author' => Auth::user()?->name ?? 'Système',
            'action' => $action,
            'object' => $object,
            'before' => $before,
            'after' => $after,
        ]);
    }
}
