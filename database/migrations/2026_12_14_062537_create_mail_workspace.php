<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mail_accounts', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('email');
            $t->string('name');
            $t->text('password');
            $t->text('signature')->nullable();
            $t->string('smtp_host');
            $t->unsignedSmallInteger('smtp_port')->default(465);
            $t->string('imap_host')->nullable();
            $t->boolean('enabled')->default(true);
            $t->boolean('ai_allowed')->default(false);
            $t->unsignedSmallInteger('hourly_limit')->default(15);
            $t->unsignedTinyInteger('start_hour')->default(0);
            $t->unsignedTinyInteger('end_hour')->default(24);
            $t->timestamp('tested_at')->nullable();
            $t->timestamp('synced_at')->nullable();
            $t->string('sync_error')->nullable();
            $t->unsignedBigInteger('uid_validity')->nullable();
            $t->unsignedBigInteger('cursor')->default(0);
            $t->timestamps();
            $t->unique(['user_id', 'email']);
        });
        Schema::create('campaigns', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('name');
            $t->string('fingerprint', 64);
            $t->unique(['user_id', 'fingerprint']);
            $t->timestamps();
        });
        Schema::create('outbox_messages', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('mail_account_id')->constrained()->cascadeOnDelete();
            $t->foreignId('campaign_id')->nullable()->constrained()->cascadeOnDelete();
            $t->uuid('token')->unique();
            $t->unsignedInteger('revision')->default(1);
            $t->json('recipients');
            $t->string('subject')->nullable();
            $t->longText('body')->nullable();
            $t->json('attachments')->nullable();
            $t->string('reply_id')->nullable();
            $t->string('timezone', 64)->default('Asia/Colombo');
            $t->string('status', 20);
            $t->dateTime('send_at')->nullable();
            $t->dateTime('available_at')->nullable();
            $t->unsignedInteger('attempts')->default(0);
            $t->string('detail')->nullable();
            $t->boolean('sandbox')->default(true);
            $t->timestamps();
            $t->index(['status', 'available_at']);
            $t->index(['mail_account_id', 'status', 'send_at']);
        });
        Schema::create('send_attempts', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('outbox_message_id')->constrained()->cascadeOnDelete();
            $t->string('provider');
            $t->unsignedBigInteger('account_id');
            $t->string('outcome');
            $t->unsignedInteger('cost');
            $t->timestamps();
            $t->index(['provider', 'created_at']);
            $t->index(['account_id', 'created_at']);
        });
        Schema::create('suppressions', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('email');
            $t->unique(['user_id', 'email']);
        });
        Schema::create('scheduler_health', function (Blueprint $t): void {
            $t->id();
            $t->timestamp('last_run')->nullable();
            $t->timestamp('last_success')->nullable();
        });
        Schema::create('messages', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('mail_account_id')->constrained()->cascadeOnDelete();
            $t->unsignedBigInteger('uid');
            $t->unsignedBigInteger('validity');
            $t->unique(['mail_account_id', 'validity', 'uid']);
            $t->string('sender');
            $t->string('sender_name')->nullable();
            $t->text('recipients')->nullable();
            $t->string('subject');
            $t->string('message_id')->nullable();
            $t->string('reply_id')->nullable();
            $t->longText('body')->nullable();
            $t->string('folder', 32)->default('inbox');
            $t->boolean('unread')->default(true);
            $t->boolean('starred')->default(false);
            $t->dateTime('received_at');
            $t->index(['mail_account_id', 'folder', 'received_at']);
            $t->index('reply_id');
        });
        Schema::create('planner_items', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('kind');
            $t->string('title');
            $t->text('description')->nullable();
            $t->string('location')->nullable();
            $t->string('timezone', 64);
            $t->dateTime('starts_at');
            $t->unsignedInteger('minutes');
            $t->boolean('all_day')->default(false);
            $t->boolean('done')->default(false);
            $t->string('repeat');
            $t->json('exceptions')->nullable();
            $t->integer('remind')->nullable();
            $t->foreignId('message_id')->nullable()->constrained('messages')->nullOnDelete();
            $t->index(['user_id', 'kind', 'starts_at']);
        });
        Schema::create('ai_providers', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $t->text('secret');
            $t->string('model');
            $t->integer('daily_cents');
            $t->boolean('enabled');
        });
        Schema::create('usage_records', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->unsignedInteger('tokens')->default(0);
            $t->integer('micro_usd');
            $t->timestamp('created_at');
            $t->index(['user_id', 'created_at']);
        });
        Schema::create('workflows', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('name');
            $t->json('draft');
            $t->unsignedBigInteger('published')->nullable();
            $t->boolean('enabled')->default(false);
        });
        Schema::create('workflow_versions', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('workflow_id')->constrained()->cascadeOnDelete();
            $t->json('graph');
        });
        Schema::create('workflow_runs', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('workflow_version_id')->constrained()->cascadeOnDelete();
            $t->uuid('token')->unique();
            $t->string('status');
            $t->boolean('dry');
            $t->unsignedInteger('step')->default(0);
            $t->json('history');
            $t->dateTime('due');
            $t->timestamps();
            $t->index(['status', 'due']);
        });
        Schema::create('approval_requests', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('workflow_run_id')->constrained()->cascadeOnDelete();
            $t->unsignedInteger('step');
            $t->unique(['workflow_run_id', 'step']);
            $t->string('digest', 64);
            $t->string('status');
            $t->dateTime('expires_at');
        });
    }

    public function down(): void
    {
        foreach (['approval_requests', 'workflow_runs', 'workflow_versions', 'workflows', 'usage_records', 'ai_providers', 'planner_items', 'messages', 'scheduler_health', 'suppressions', 'send_attempts', 'outbox_messages', 'campaigns', 'mail_accounts'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
