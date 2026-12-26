<?php

namespace App\Notifications\Concerns;

trait PlainText
{
    /** Le texte saisi par un visiteur ne doit pas pouvoir créer un lien ou une mise en forme dans l'e-mail. */
    private function plain(?string $text): string
    {
        return trim(preg_replace('/[\[\]()<>*_`#|\\\\]|https?:\/\//', ' ', (string) $text));
    }
}
