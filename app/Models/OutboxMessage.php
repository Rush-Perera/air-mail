<?php

namespace App\Models;

use Database\Factories\OutboxMessageFactory;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OutboxMessage extends Model
{
    /** @use HasFactory<OutboxMessageFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return ['recipients' => 'array', 'attachments' => 'array', 'sandbox' => 'boolean', 'send_at' => 'immutable_datetime', 'available_at' => 'immutable_datetime'];
    }

    /** @return BelongsTo<MailAccount,$this> */
    public function account(): BelongsTo
    {
        return $this->belongsTo(MailAccount::class, 'mail_account_id');
    }

    #[Scope]
    protected function owned(Builder $query, int $userId): void
    {
        $query->whereIn('mail_account_id', MailAccount::where('user_id', $userId)->select('id'));
    }
}
