<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agents', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('mail_account_id')->constrained()->cascadeOnDelete();
            $t->string('name');
            $t->string('objective', 400);
            $t->string('tool');
            $t->boolean('enabled')->default(true);
        });
        Schema::create('agent_runs', function (Blueprint $t): void {
            $t->id();
            $t->foreignId('agent_id')->constrained()->cascadeOnDelete();
            $t->foreignId('message_id')->constrained()->cascadeOnDelete();
            $t->string('status');
            $t->uuid('token')->unique();
            $t->text('result')->nullable();
            $t->timestamps();
            $t->index(['status', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_runs');
        Schema::dropIfExists('agents');
    }
};
