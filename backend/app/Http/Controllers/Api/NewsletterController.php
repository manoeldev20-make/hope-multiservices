<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NewsletterSubscriber;
use App\Notifications\NewsletterSignup;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class NewsletterController extends Controller
{
    /** POST /v1/newsletter : la réponse est la même pour une adresse déjà inscrite et pour un robot. */
    public function store(Request $request): JsonResponse
    {
        app()->setLocale($request->input('locale') === 'en' ? 'en' : 'fr');

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'locale' => ['required', Rule::in(['fr', 'en'])],
        ], ['name.required' => __('forms.name'), 'email.*' => __('forms.email'), 'max' => __('forms.too_long')]);
        $data['email'] = Str::lower($data['email']);

        if (blank($request->input('website'))) {
            $subscriber = NewsletterSubscriber::firstOrCreate(
                ['email' => $data['email']],
                [...$data, 'consented_at' => now()],
            );

            if ($subscriber->wasRecentlyCreated) {
                rescue(fn () => Notification::route('mail', config('hope.alert_emails'))->notify(new NewsletterSignup($subscriber)));
            }
        }

        return response()->json(['received' => true], 201);
    }
}
