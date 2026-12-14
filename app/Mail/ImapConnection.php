<?php

namespace App\Mail;

use App\Models\MailAccount;
use RuntimeException;

class ImapConnection
{
    /** @var resource|null */
    private $socket;

    private float $deadline;

    private int $sequence = 0;

    public function open(MailAccount $account): int
    {
        if (! $account->enabled || ! $account->imap_host || ! in_array($account->imap_host, config('workspace.hosts'), true)) {
            throw new RuntimeException('IMAP is disabled');
        }
        $this->deadline = microtime(true) + 12;
        $this->socket = @stream_socket_client('ssl://'.$account->imap_host.':993', $errno, $error, 4, STREAM_CLIENT_CONNECT, stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'allow_self_signed' => false]]));
        if (! $this->socket) {
            throw new RuntimeException('IMAP connection failed');
        }
        stream_set_timeout($this->socket, 4);
        if (! str_starts_with((string) fgets($this->socket, 4096), '* OK')) {
            throw new RuntimeException('Unexpected greeting');
        }
        $this->command('LOGIN "'.addcslashes($account->email, '\\"').'" "'.addcslashes($account->password, '\\"').'"');
        $response = $this->command('EXAMINE INBOX');
        if (! preg_match('/\[UIDVALIDITY (\d+)\]/i', $response, $match)) {
            throw new RuntimeException('Missing mailbox identifier');
        }

        return (int) $match[1];
    }

    /** @return list<int> */
    public function next(int $after): array
    {
        $response = $this->command('UID SEARCH UID '.($after + 1).':*');
        if (! preg_match('/^\* SEARCH( [\d ]+)?\r?$/mi', $response, $match)) {
            throw new RuntimeException('Unsupported search');
        }
        $ids = array_filter(array_map('intval', explode(' ', trim($match[1] ?? ''))), fn (int $uid): bool => $uid > $after);
        sort($ids);

        return array_slice($ids, $after ? 0 : -10, 10);
    }

    public function fetch(int $uid, bool $header): string
    {
        $literal = null;
        $this->command('UID FETCH '.$uid.' (BODY.PEEK['.($header ? 'HEADER' : '').'])', $literal);

        return $literal ?? throw new RuntimeException('Message unavailable');
    }

    private function command(#[\SensitiveParameter] string $command, ?string &$literal = null): string
    {
        $tag = 'A'.(++$this->sequence);
        $wire = $tag.' '.$command."\r\n";
        if (fwrite($this->socket, $wire) !== strlen($wire)) {
            throw new RuntimeException('IMAP write failed');
        }
        $reply = '';
        while (microtime(true) < $this->deadline && strlen($reply) < 1048576 && ($line = fgets($this->socket, 1048576)) !== false) {
            if (str_starts_with($line, $tag.' OK')) {
                return $reply;
            }
            if (str_starts_with($line, $tag.' ')) {
                break;
            }
            $reply .= $line;
            if (preg_match('/\{(\d+)\}\r\n$/', $line, $match)) {
                $length = (int) $match[1];
                if ($length > 4194304 || $literal !== null) {
                    break;
                }
                $literal = '';
                while (strlen($literal) < $length && microtime(true) < $this->deadline) {
                    $chunk = fread($this->socket, min(65536, $length - strlen($literal)));
                    if ($chunk === false || $chunk === '') {
                        break 2;
                    }
                    $literal .= $chunk;
                }
            }
        }
        throw new RuntimeException('Incomplete IMAP response');
    }

    public function __destruct()
    {
        if (is_resource($this->socket)) {
            fclose($this->socket);
        }
    }
}
