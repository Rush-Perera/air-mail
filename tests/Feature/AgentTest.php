<?php

use App\AI\Provider;
use App\Models\MailAccount;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

uses(TestCase::class, LazilyRefreshDatabase::class);
it('requires message consent and rechecks revoked agent permissions before processing', function (): void {
    config(['workspace.ai' => true]);
    $account = MailAccount::factory()->create(['ai_allowed' => true]);
    $this->actingAs(User::findOrFail($account->user_id));
    DB::table('messages')->insert(['mail_account_id' => $account->id, 'uid' => 1, 'validity' => 1, 'sender' => 'sender@example.org', 'subject' => 'Hello', 'body' => 'Hi', 'received_at' => now()]);
    $this->post(route('addAgent'), ['account' => $account->id, 'tool' => 'draft', 'name' => 'Draft', 'objective' => 'Reply'])->assertSessionHasNoErrors();
    $payload = ['action' => 'run', 'message' => 1, 'token' => fake()->uuid()];
    $this->patch(route('manageAgent', 1), $payload)->assertSessionHasErrors('consent');
    $this->patch(route('manageAgent', 1), $payload + ['consent' => true])->assertSessionHasNoErrors();
    $this->patch(route('manageAgent', 1), ['action' => 'disable']);
    $provider = Mockery::mock(Provider::class);
    $provider->shouldNotReceive('suggest');
    $this->instance(Provider::class, $provider);
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->assertDatabaseHas('agent_runs', ['status' => 'failed']);
});
