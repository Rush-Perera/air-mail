<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, LazilyRefreshDatabase::class);
it('keeps weekly exceptions and restricts calendar exports', function (): void {
    $this->actingAs(User::factory()->create());
    $this->post(route('planItem'), ['title' => 'Office hours', 'kind' => 'calendar', 'timezone' => 'Asia/Colombo', 'when' => '2027-02-01T09:00', 'minutes' => 45, 'repeat' => 'weekly'])->assertSessionHasNoErrors();
    $this->delete(route('removeItem', 1), ['skip' => '2027-02-08'])->assertSessionHasNoErrors();
    $this->get(route('calendarFile', 1))->assertOk()->assertSee('EXDATE:20270208T033000Z');
    $this->get(route('dashboard', ['view' => 'calendar', 'date' => '2027-02-01']))->assertOk()->assertViewHas('page', fn (array $page): bool => $page['props']['items'][1]['occurrence'] === '2027-02-15');
    $this->actingAs(User::factory()->create())->get(route('calendarFile', 1))->assertNotFound();
});
