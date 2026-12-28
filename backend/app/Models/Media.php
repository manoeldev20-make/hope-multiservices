<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Photo envoyée depuis le tableau de bord, affichée sur le site à l'adresse /v1/media/{name}. */
class Media extends Model
{
    public const DISK = 'local';

    public const FOLDER = 'media';

    protected $fillable = ['name', 'original_name', 'width', 'height', 'size', 'user_id'];

    /** Valeur d'un champ photo : « site:nom » (photo d'origine) ou « media/nom.webp », avec le point à garder visible en %. */
    public const PATTERN = '~^(site:[\w-]{1,80}|media/[\w-]{1,50}\.(webp|jpg|png))(#\d{1,3},\d{1,3})?$~';

    public function path(): string
    {
        return self::FOLDER.'/'.$this->name;
    }
}
