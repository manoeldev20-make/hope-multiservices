<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/** Poste à pourvoir. slug : identifiant dans l'adresse et dans le formulaire du site, fixé à la création. */
class JobOpening extends Model
{
    use HasFactory;

    protected $fillable = ['slug', 'title', 'trade', 'place', 'contract', 'missions', 'profile', 'deadline', 'open'];

    protected static function booted(): void
    {
        static::creating(function (JobOpening $job) {
            $job->slug ??= Str::limit(Str::slug($job->title), 70, '').'-'.Str::lower(Str::random(5));
        });
    }

    protected function casts(): array
    {
        return ['deadline' => 'date:Y-m-d', 'open' => 'boolean'];
    }

    /** Visible sur le site : ouvert, et date limite pas encore passée. */
    public function scopePublished(Builder $query): void
    {
        $today = now('Africa/Porto-Novo')->toDateString();
        $query->where('open', true)->where(fn (Builder $q) => $q->whereNull('deadline')->orWhereDate('deadline', '>=', $today));
    }
}
