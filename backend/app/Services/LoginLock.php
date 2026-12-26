<?php

namespace App\Services;

use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\RateLimiter;

/** Compte bloqué 15 minutes après 5 échecs, mot de passe et code confondus. */
class LoginLock
{
    private const ATTEMPTS = 5;

    private const SECONDS = 900;

    public function ensureOpen(string $email): void
    {
        if (! RateLimiter::tooManyAttempts($this->lock($email), 1)) {
            return;
        }

        $minutes = (int) ceil(RateLimiter::availableIn($this->lock($email)) / 60);

        throw new HttpResponseException(response()->json([
            'code' => 'locked',
            'message' => "Trop d'essais. Réessayez dans {$minutes} min.",
        ], 429));
    }

    public function failed(string $email): void
    {
        if (RateLimiter::hit($this->counter($email), self::SECONDS) >= self::ATTEMPTS) {
            RateLimiter::clear($this->counter($email));
            RateLimiter::hit($this->lock($email), self::SECONDS);
            $this->ensureOpen($email);
        }
    }

    public function succeeded(string $email): void
    {
        RateLimiter::clear($this->counter($email));
    }

    private function counter(string $email): string
    {
        return 'login-failures:'.sha1($email);
    }

    private function lock(string $email): string
    {
        return 'login-lock:'.sha1($email);
    }
}
