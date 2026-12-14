<?php

namespace App\Models;

use Database\Factories\MailAccountFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['email', 'name', 'smtp_host', 'smtp_port', 'imap_host', 'password', 'enabled', 'signature', 'hourly_limit', 'start_hour', 'end_hour', 'ai_allowed'])]
#[Hidden(['password'])]
class MailAccount extends Model
{
    /** @use HasFactory<MailAccountFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['password' => 'encrypted', 'enabled' => 'boolean', 'ai_allowed' => 'boolean', 'tested_at' => 'datetime', 'synced_at' => 'datetime'];
    }
}
