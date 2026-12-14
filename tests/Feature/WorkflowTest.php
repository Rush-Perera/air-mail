<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, LazilyRefreshDatabase::class);

function exampleFlow(string $title = 'Original'): array
{
    return ['name' => 'Review', 'publish' => true, 'graph' => json_encode([
        ['id' => 'a', 'type' => 'manual', 'value' => 'start', 'next' => 'b'],
        ['id' => 'b', 'type' => 'approval', 'value' => 'review', 'next' => 'c'],
        ['id' => 'c', 'type' => 'task', 'value' => $title, 'next' => null],
    ])];
}
it('isolates execution versions, deduplicates triggers and waits for approval', function (): void {
    $this->freezeTime();
    $this->actingAs(User::factory()->create());
    $this->post(route('saveFlow'), exampleFlow())->assertSessionHasNoErrors();
    $run = ['action' => 'run', 'token' => fake()->uuid()];
    $this->post(route('runFlow', 1), $run);
    $this->post(route('runFlow', 1), $run);
    $this->post(route('saveFlow'), exampleFlow('Updated') + ['id' => 1]);
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->assertDatabaseCount('workflow_runs', 1);
    $this->assertDatabaseCount('planner_items', 0);
    $this->post(route('decide', 1), ['action' => 'approve'])->assertRedirect();
    $this->artisan('workspace:tick')->assertSuccessful();
    $this->assertDatabaseHas('planner_items', ['title' => 'Original']);
    $this->post(route('decide', 1), ['action' => 'approve'])->assertConflict();
});
it('rejects loops and keeps dry runs isolated', function (): void {
    $this->actingAs(User::factory()->create());
    $data = exampleFlow();
    $this->post(route('saveFlow'), array_replace($data, ['graph' => str_replace('null', '"a"', $data['graph'])]))->assertSessionHasErrors('graph');
    $this->post(route('saveFlow'), $data);
    $this->post(route('runFlow', 1), ['action' => 'test', 'token' => fake()->uuid()]);
    foreach (range(1, 3) as $i) {
        $this->artisan('workspace:tick')->assertSuccessful();
    }
    $this->assertDatabaseHas('workflow_runs', ['status' => 'complete']);
    $this->assertDatabaseCount('approval_requests',0);
    $this->assertDatabaseCount('planner_items',0);
});
