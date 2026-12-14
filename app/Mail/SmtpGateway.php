<?php

namespace App\Mail;

use App\Models\MailAccount;
use App\Models\OutboxMessage;
use Illuminate\Support\Facades\App;
use Symfony\Component\Mailer\Exception\UnexpectedResponseException;
use Symfony\Component\Mailer\Transport\Smtp\EsmtpTransport;
use Symfony\Component\Mailer\Transport\Smtp\Stream\SocketStream;
use Throwable;

class SmtpGateway
{
    public static function active(): bool
    {
        return App::isProduction() && config('workspace.live');
    }

    private function connect(MailAccount $account): EsmtpTransport
    {
        if (! in_array($account->smtp_host, config('workspace.hosts'), true)) {
            throw new \RuntimeException('Host is disabled');
        }
        $smtp = new EsmtpTransport($account->smtp_host, $account->smtp_port, $account->smtp_port === 465);
        $smtp->setRequireTls(true)->setUsername($account->email)->setPassword($account->password);
        $stream = $smtp->getStream();
        if ($stream instanceof SocketStream) {
            $stream->setTimeout(6);
        }
        $smtp->start();

        return $smtp;
    }

    public function test(MailAccount $account): bool
    {
        try {
            $this->connect($account)->stop();

            return true;
        } catch (Throwable) {
            return false;
        }
    }

    public function submit(OutboxMessage $message, MailContent $content): string
    {
        try {
            $email = $content->build($message);
            $email->toString();
        } catch (Throwable) {
            return 'invalid';
        }
        if ($message->sandbox) {
            return 'simulated';
        }
        if (! self::active()) {
            return 'blocked';
        }
        try {
            $smtp = $this->connect($message->account);
        } catch (Throwable) {
            return 'offline';
        }
        try {
            return $smtp->send($email) ? 'submitted' : 'uncertain';
        } catch (UnexpectedResponseException $error) {
            return match (intdiv((int) $error->getCode(), 100)) {
                4 => 'temporary',5 => 'rejected',default => 'uncertain'
            };
        } catch (Throwable) {
            return 'uncertain';
        }
    }
}
