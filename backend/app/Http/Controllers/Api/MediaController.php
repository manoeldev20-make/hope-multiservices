<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Photo du site envoyée depuis le tableau de bord. Son nom change à chaque envoi : elle peut rester en cache. */
class MediaController extends Controller
{
    public function __invoke(string $name): StreamedResponse
    {
        $path = Media::where('name', $name)->firstOrFail()->path();
        abort_unless(Storage::disk(Media::DISK)->exists($path), 404);

        return Storage::disk(Media::DISK)->response($path, $name, [
            'Cache-Control' => 'public, max-age=31536000, immutable',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
