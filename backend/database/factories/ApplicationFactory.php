<?php

namespace Database\Factories;

use App\Models\Application;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Application>
 */
class ApplicationFactory extends Factory
{
    public function definition(): array
    {
        return [
            'status' => 'nouvelle',
            'name' => fake()->name(),
            'phone' => '+229 01 '.fake()->unique()->numerify('########'),
            'city' => 'Cotonou',
            'source' => 'direct',
            'consented_at' => now(),
            'last_contact_at' => now(),
        ];
    }
}
