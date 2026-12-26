<?php

namespace App\Console\Commands;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

/** Premier compte du tableau de bord. Les suivants se créent dans l'écran Administration. */
class CreateAdmin extends Command
{
    protected $signature = 'hope:admin
        {--depuis-reglages : Sans question, avec HOPE_FIRST_ADMIN_… (mise en ligne) ; ne fait rien si un administrateur existe déjà}';

    protected $description = 'Crée un compte administrateur du tableau de bord';

    public function handle(): int
    {
        if ($this->option('depuis-reglages')) {
            $data = config('hope.first_admin');

            if (User::where('role', Role::Administrateur)->exists() || blank($data['email']) || blank($data['password'])) {
                $this->info('Compte administrateur : rien à créer.');

                return self::SUCCESS;
            }
        } else {
            $data = [
                'name' => $this->ask('Nom et prénom'),
                'email' => $this->ask('Adresse e-mail'),
                'password' => $this->secret('Mot de passe (10 caractères au moins, rien ne s\'affiche pendant la saisie)'),
            ];
        }

        $data['email'] = mb_strtolower(trim((string) $data['email']));

        $validator = Validator::make($data, [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users'],
            'password' => ['required', 'string', 'max:72', Password::min(10)],
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        User::create([...$data, 'role' => Role::Administrateur, 'active' => true]);
        $this->info('Compte administrateur créé. Connectez-vous au tableau de bord : '.config('hope.admin_url'));

        return self::SUCCESS;
    }
}
