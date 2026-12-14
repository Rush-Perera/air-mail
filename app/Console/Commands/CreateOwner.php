<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class CreateOwner extends Command
{
    protected $signature = 'workspace:owner {email} {--name=Owner}';

    protected $description = 'Create the first verified workspace owner';

    public function handle(): int
    {
        if (User::exists()) {
            $this->error('An owner already exists.');

            return self::FAILURE;
        }
        $data = ['email' => $this->argument('email'), 'name' => $this->option('name'), 'password' => $this->secret('Choose a private password'), 'password_confirmation' => $this->secret('Repeat password')];
        $validator = Validator::make($data, ['email' => ['required', 'email', 'max:254'], 'name' => ['required', 'string', 'max:100'], 'password' => ['required', 'confirmed', Password::min(12)->mixedCase()->numbers()->symbols()]]);
        if ($validator->fails()) {
            $this->error($validator->errors()->first());

            return self::FAILURE;
        }
        $user = new User($validator->validated());
        $user->email_verified_at = now();
        $user->save();

        return self::SUCCESS;
    }
}
