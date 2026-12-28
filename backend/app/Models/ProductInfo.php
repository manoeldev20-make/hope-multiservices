<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Informations internes d'un produit du catalogue (écrans Logements et Véhicules). */
class ProductInfo extends Model
{
    public const DEFAULTS = ['units' => 1, 'plate' => null, 'partner' => null, 'note' => null];

    protected $fillable = ['kind', 'product_id', 'units', 'plate', 'partner', 'note'];

    protected $attributes = ['units' => 1];

    protected function casts(): array
    {
        return ['units' => 'integer'];
    }
}
