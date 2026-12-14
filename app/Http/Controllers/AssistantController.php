<?php

namespace App\Http\Controllers;

use App\AI\Provider;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;

class AssistantController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $where = ['user_id' => $request->user()->id];
        $exists = DB::table('ai_providers')->where($where)->exists();
        $values = $request->validate(['password' => [$exists ? 'nullable' : 'required', 'string', 'max:512'], 'model' => ['required', 'in:gpt-5.4-mini,gpt-5.4-nano'], 'daily_cents' => ['required', 'integer', 'between:0,1000'], 'enabled' => ['required', 'boolean']]);
        if ($values['password'] ?? null) {
            $values['secret'] = Crypt::encryptString($values['password']);
        }
        unset($values['password']);
        DB::table('ai_providers')->updateOrInsert($where, $values);

        return back();
    }

    public function ask(Request $request, Provider $provider): JsonResponse
    {
        $data = $request->validate(['consent' => ['required', 'accepted'], 'message' => ['required', 'integer'], 'prompt' => ['required', 'string', 'max:500']]);

        return response()->json($provider->suggest($request->user()->id, (int) $data['message'], $data['prompt']));
    }
}
