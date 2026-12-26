<?php

namespace App\Services;

use App\Models\User;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use PragmaRX\Google2FA\Google2FA;

/** Double authentification par application (Google Authenticator, Microsoft Authenticator…). */
class TwoFactor
{
    public function __construct(private Google2FA $engine) {}

    /** Ce qu'il faut pour relier l'application : QR code, et clé à recopier si le téléphone ne peut pas le lire. */
    public function setup(User $user): array
    {
        if (! $user->two_factor_secret) {
            $user->forceFill(['two_factor_secret' => $this->engine->generateSecretKey(32)])->save();
        }

        $url = $this->engine->getQRCodeUrl('Hope Multiservices', $user->email, $user->two_factor_secret);
        $svg = (new Writer(new ImageRenderer(new RendererStyle(200, 1), new SvgImageBackEnd)))->writeString($url);

        return [
            'secret' => $user->two_factor_secret,
            'qr' => 'data:image/svg+xml;base64,'.base64_encode($svg),
        ];
    }

    /** Code à 6 chiffres, ou code de secours une fois la double authentification activée. */
    public function accepts(User $user, string $code): bool
    {
        $code = Str::lower(preg_replace('/\s+/', '', $code));

        if (preg_match('/^\d{6}$/', $code)) {
            $step = $this->engine->verifyKeyNewer($user->two_factor_secret, $code, $user->two_factor_last_step ?? 0);

            return $step && $user->forceFill(['two_factor_last_step' => $step])->save();
        }

        $codes = $user->two_factor_recovery_codes ?? [];

        if (! $user->two_factor_confirmed_at || ! in_array($code, $codes, true)) {
            return false;
        }

        return $user->forceFill(['two_factor_recovery_codes' => array_values(array_diff($codes, [$code]))])->save();
    }

    /** Active la double authentification et renvoie les codes de secours, montrés une seule fois. */
    public function confirm(User $user): array
    {
        $codes = Collection::times(8, fn () => Str::lower(Str::random(5).'-'.Str::random(5)))->all();
        $user->forceFill(['two_factor_confirmed_at' => now(), 'two_factor_recovery_codes' => $codes])->save();

        return $codes;
    }

    /** Téléphone perdu : la personne reliera une nouvelle application à sa prochaine connexion. */
    public function reset(User $user): void
    {
        $user->forceFill([
            'two_factor_secret' => null,
            'two_factor_recovery_codes' => null,
            'two_factor_last_step' => null,
            'two_factor_confirmed_at' => null,
        ])->save();
        $user->endSessions();
    }
}
