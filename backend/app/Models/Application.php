<?php

namespace App\Models;

use App\Enums\ApplicationStatus;
use App\Enums\TrafficSource;
use App\Models\Concerns\ReceivedBetween;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

/** Candidature. Le CV est dans l'espace privé du serveur, supprimé avec elle. */
class Application extends Model
{
    use HasFactory, ReceivedBetween;

    public const DISK = 'local';

    protected $fillable = [
        'job_opening_id', 'status', 'locale', 'name', 'phone', 'email', 'city', 'experience', 'languages', 'availability',
        'licence', 'message', 'cv_path', 'cv_name', 'page', 'source', 'utm', 'consented_at', 'last_contact_at',
    ];

    protected static function booted(): void
    {
        static::saving(fn (Application $application) => $application->phone_key = self::phoneKey($application->phone));
        static::deleted(fn (Application $application) => $application->deleteCv());
    }

    protected function casts(): array
    {
        return [
            'status' => ApplicationStatus::class,
            'source' => TrafficSource::class,
            'utm' => 'array',
            'consented_at' => 'datetime',
            'last_contact_at' => 'datetime',
        ];
    }

    public function jobOpening(): BelongsTo
    {
        return $this->belongsTo(JobOpening::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(ApplicationComment::class);
    }

    /** Candidature déjà reçue de la même personne pour le même poste. */
    public static function twin(?int $jobOpeningId, string $phone): ?self
    {
        return self::where('job_opening_id', $jobOpeningId)->where('phone_key', self::phoneKey($phone))->first();
    }

    public static function phoneKey(string $phone): string
    {
        return substr(preg_replace('/\D/', '', $phone), -8);
    }

    public function deleteCv(): void
    {
        if ($this->cv_path) {
            Storage::disk(self::DISK)->delete($this->cv_path);
        }
    }
}
