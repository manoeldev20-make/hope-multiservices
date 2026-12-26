<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\AuditLog;
use App\Models\User;
use App\Services\LoginLock;
use App\Services\TwoFactor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Illuminate\Validation\ValidationException;

/** Connexion de l'équipe en deux étapes (BE-01) : mot de passe, puis code de l'application. */
class AuthController extends Controller
{
    /** Délai pour saisir le code après le mot de passe. */
    private const PENDING_SECONDS = 600;

    public function __construct(private LoginLock $lock, private TwoFactor $twoFactor) {}

    /** Où en est la personne : login, setup (relier son application), code ou done. */
    public function show(Request $request): JsonResponse
    {
        return response()->json($this->state($request));
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:160'],
            'password' => ['required', 'string', 'max:200'],
        ]);
        $email = mb_strtolower($data['email']);
        $this->lock->ensureOpen($email);

        if (! Auth::validate(['email' => $email, 'password' => $data['password'], 'active' => true])) {
            $this->lock->failed($email);

            throw ValidationException::withMessages(['password' => 'Adresse e-mail ou mot de passe incorrect.']);
        }

        $request->session()->regenerate();
        $request->session()->put('login', ['id' => Auth::getLastAttempted()->id, 'at' => now()->timestamp]);

        return response()->json($this->state($request));
    }

    public function code(Request $request): JsonResponse
    {
        $code = $request->validate(['code' => ['required', 'string', 'max:30']])['code'];

        if (! $user = $this->pending($request)) {
            throw ValidationException::withMessages(['session' => 'Le délai est dépassé. Saisissez à nouveau votre mot de passe.']);
        }

        $this->lock->ensureOpen($user->email);

        if (! $this->twoFactor->accepts($user, $code)) {
            $this->lock->failed($user->email);

            throw ValidationException::withMessages(['code' => 'Code incorrect ou déjà utilisé. Attendez le code suivant et réessayez.']);
        }

        $recoveryCodes = $user->two_factor_confirmed_at ? null : $this->twoFactor->confirm($user);

        $this->lock->succeeded($user->email);
        $user->forceFill(['last_login_at' => now()])->save();
        Auth::login($user);
        $request->session()->forget('login');
        $request->session()->regenerate();
        AuditLog::record('Connexion', $user->name);

        return response()->json([...$this->state($request), 'recovery_codes' => $recoveryCodes]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['step' => 'login']);
    }

    /** Même réponse que l'adresse existe ou non : on ne révèle pas qui a un compte. */
    public function forgot(Request $request): JsonResponse
    {
        $email = $request->validate(['email' => ['required', 'string', 'email', 'max:160']])['email'];
        Password::sendResetLink(['email' => mb_strtolower($email), 'active' => true]);

        return response()->json(['message' => 'Si cette adresse a un compte, un lien vient de lui être envoyé.']);
    }

    /** Choix du mot de passe depuis le lien reçu par e-mail. */
    public function password(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:160'],
            'token' => ['required', 'string', 'max:200'],
            'password' => ['required', 'string', 'max:72', PasswordRule::min(10)],
        ]);
        $data['email'] = mb_strtolower($data['email']);
        $invited = User::where('email', $data['email'])->whereNull('password')->exists();

        $status = Password::broker($invited ? 'invitations' : 'users')->reset(
            [...$data, 'active' => true],
            function (User $user, string $password) use ($invited) {
                $user->forceFill(['password' => $password])->save();
                $user->endSessions();
                AuditLog::record($invited ? 'Invitation acceptée' : 'Mot de passe changé', $user->name);
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['token' => 'Ce lien n\'est plus valable. Demandez-en un nouveau depuis la page de connexion.']);
        }

        return response()->json(['step' => 'login']);
    }

    private function state(Request $request): array
    {
        if (($user = Auth::user()) && $user->active) {
            return ['step' => 'done', 'user' => (new UserResource($user))->withRights()];
        }

        if (! $user = $this->pending($request)) {
            return ['step' => 'login'];
        }

        return $user->two_factor_confirmed_at
            ? ['step' => 'code']
            : ['step' => 'setup', ...$this->twoFactor->setup($user)];
    }

    /** Personne qui a donné le bon mot de passe mais pas encore son code. */
    private function pending(Request $request): ?User
    {
        $login = $request->session()->get('login');

        if (! $login || now()->timestamp - $login['at'] > self::PENDING_SECONDS) {
            return null;
        }

        return User::where('active', true)->find($login['id']);
    }
}
