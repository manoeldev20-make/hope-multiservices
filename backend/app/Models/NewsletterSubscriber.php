<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Personne inscrite aux offres et nouveautés. */
class NewsletterSubscriber extends Model
{
    protected $fillable = ['name', 'email', 'locale', 'consented_at'];

    protected function casts(): array
    {
        return ['consented_at' => 'datetime'];
    }
}
