<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/** Photos du site envoyées par l'équipe. Le tableau de bord les réduit déjà à 2 000 px ; un fichier qui n'est pas une photo est refusé. */
class MediaController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => Media::latest('id')->limit(200)->get()->map($this->resource(...))]);
    }

    public function store(Request $request): JsonResponse
    {
        $file = $request->validate(
            ['file' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120', 'dimensions:min_width=60,min_height=20,max_width=6000,max_height=6000']],
            ['file.*' => 'Envoyez une photo JPG, PNG ou WebP de 5 Mo au plus.'],
        )['file'];

        [$width, $height] = getimagesize($file->getRealPath());
        $extension = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$file->getMimeType()];
        $media = Media::create([
            'name' => Str::lower(Str::random(20)).'.'.$extension,
            'original_name' => Str::limit($file->getClientOriginalName(), 150, ''),
            'width' => $width,
            'height' => $height,
            'size' => $file->getSize(),
            'user_id' => $request->user()->id,
        ]);
        $file->storeAs(Media::FOLDER, $media->name, Media::DISK);
        AuditLog::record('Photo envoyée', $media->original_name);

        return response()->json(['data' => $this->resource($media)], 201);
    }

    private function resource(Media $media): array
    {
        return ['photo' => $media->path(), 'name' => $media->original_name, 'width' => $media->width, 'height' => $media->height];
    }
}
