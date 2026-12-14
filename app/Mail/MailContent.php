<?php

namespace App\Mail;

use App\Models\OutboxMessage;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Email;

class MailContent
{
    public function build(OutboxMessage $message): Email
    {
        $account = $message->account;
        $text = $message->body.($account->signature ? "\n\n".$account->signature : '');
        $email = (new Email)->from(new Address($account->email, $account->name))->replyTo($account->email)
            ->subject($message->subject)->text($text)->html(nl2br(e($text)));
        foreach (['to', 'cc', 'bcc'] as $field) {
            if ($message->recipients[$field]) {
                $email->{$field}(...$message->recipients[$field]);
            }
        }
        $headers = $email->getHeaders();
        $headers->addIdHeader('Message-ID', $message->token.'@'.explode('@', $account->email)[1]);
        if ($message->reply_id) {
            $headers->addIdHeader('In-Reply-To', $message->reply_id);
            $headers->addIdHeader('References', $message->reply_id);
        }
        foreach ($message->attachments ?? [] as $file) {
            $bytes = Storage::disk('local')->get($file['path']);
            if ($bytes === null) {
                throw new \RuntimeException('Missing attachment');
            }
            $email->attach($bytes, $file['name'], $file['mime']);
        }

        return $email;
    }
}
