<?php

namespace App\Jobs;

use App\Mail\MailContent;
use App\Mail\SmtpGateway;
use App\Scheduling\Outbox;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class SubmitMessage implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public function __construct(public int $messageId, public int $revision) {}

    public function handle(Outbox $outbox, SmtpGateway $gateway, MailContent $content): void
    {
        $claim = $outbox->claim($this->messageId, $this->revision);
        if ($claim) {
            [$message,$attempt] = $claim;
            $outbox->finish($message, $attempt, $gateway->submit($message, $content));
        }
    }
}
