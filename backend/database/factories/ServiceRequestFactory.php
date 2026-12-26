<?php

namespace Database\Factories;

use App\Enums\Brand;
use App\Enums\RequestType;
use App\Models\ServiceRequest;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ServiceRequest>
 */
class ServiceRequestFactory extends Factory
{
    public function definition(): array
    {
        return [
            'reference' => 'DEM-'.fake()->unique()->numerify('#####'),
            'type' => RequestType::CareClean,
            'brand' => Brand::CareClean,
            'status' => 'nouvelle',
            'locale' => 'fr',
            'name' => fake()->name(),
            'phone' => '+229 01 97 00 00 00',
            'email' => fake()->safeEmail(),
            'answers' => [['key' => 'service', 'label' => 'Prestation', 'value' => 'Ménage à domicile']],
            'page' => '/care-clean',
            'source' => 'direct',
            'consented_at' => now(),
        ];
    }

    public function signature(): static
    {
        return $this->state(['type' => RequestType::Signature, 'brand' => Brand::Signature]);
    }
}
