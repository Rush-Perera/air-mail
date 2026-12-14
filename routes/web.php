<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\AgentController;
use App\Http\Controllers\AssistantController;
use App\Http\Controllers\CampaignController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\OutboxController;
use App\Http\Controllers\PlannerController;
use App\Http\Controllers\WorkflowController;
use App\Http\Controllers\WorkspaceController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => auth()->check() ? redirect()->route('dashboard') : Inertia::render('auth/login', ['canResetPassword' => true, 'status' => session('status')]))->name('home');
Route::middleware(['auth', 'verified'])->group(function (): void {
    Route::get('dashboard', [WorkspaceController::class, 'index'])->name('dashboard');
    Route::post('sync/{id}', [MessageController::class, 'sync'])->middleware('throttle:10,1')->name('syncMail');
    Route::patch('messages/{id}', [MessageController::class, 'update'])->name('markMail');
    Route::post('campaigns', [CampaignController::class, 'store'])->name('batch');
    Route::post('campaigns/preview', [CampaignController::class, 'preview'])->middleware('throttle:15,1')->name('previewBatch');
    Route::patch('campaigns/{id}', [CampaignController::class, 'update'])->name('controlBatch');
    Route::get('campaigns/{id}', [CampaignController::class, 'export'])->name('exportBatch');
    Route::post('suppression', [CampaignController::class, 'suppress'])->name('suppress');
    Route::post('planner', [PlannerController::class, 'store'])->name('planItem');
    Route::delete('planner/{id}', [PlannerController::class, 'destroy'])->name('removeItem');
    Route::get('planner/{id}', [PlannerController::class, 'export'])->name('calendarFile');
    Route::post('agents', [AgentController::class, 'store'])->name('addAgent');
    Route::patch('agents/{id}', [AgentController::class, 'update'])->name('manageAgent');
    Route::post('assistant', [AssistantController::class, 'store'])->name('configureAi');
    Route::post('assistant/ask', [AssistantController::class, 'ask'])->middleware('throttle:8,1')->name('askAi');
    Route::post('workflows', [WorkflowController::class, 'store'])->name('saveFlow');
    Route::post('workflows/{id}', [WorkflowController::class, 'run'])->name('runFlow');
    Route::post('approvals/{id}', [WorkflowController::class, 'decide'])->name('decide');
    Route::post('accounts', [AccountController::class, 'store'])->name('mailbox');
    Route::post('accounts/{id}/test', [AccountController::class, 'test'])->middleware('throttle:5,1')->name('probe');
    Route::post('outbox', [OutboxController::class, 'store'])->name('compose');
    Route::patch('outbox/{id}', [OutboxController::class, 'update'])->name('transition');
    Route::get('outbox/{id}/files/{index}', [OutboxController::class, 'download'])->name('attachment');
});

require __DIR__.'/settings.php';
