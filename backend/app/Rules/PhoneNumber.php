<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/** Entre 8 et 15 chiffres, avec ou sans indicatif, espaces ou points (même règle que le site). */
class PhoneNumber implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $digits = is_string($value) ? strlen(preg_replace('/\D/', '', $value)) : 0;

        if ($digits < 8 || $digits > 15) {
            $fail(__('forms.phone'));
        }
    }
}
