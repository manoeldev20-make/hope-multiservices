<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Commentaire de l'équipe sur une candidature. */
class ApplicationComment extends Model
{
    protected $fillable = ['user_id', 'author', 'text'];
}
