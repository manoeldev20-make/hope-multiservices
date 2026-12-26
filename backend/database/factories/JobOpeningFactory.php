<?php

namespace Database\Factories;

use App\Models\JobOpening;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<JobOpening>
 */
class JobOpeningFactory extends Factory
{
    public function definition(): array
    {
        return [
            'slug' => fake()->unique()->slug(2),
            'title' => 'Agent(e) d\'entretien',
            'place' => 'Cotonou',
            'contract' => 'CDD',
            'open' => true,
        ];
    }
}
