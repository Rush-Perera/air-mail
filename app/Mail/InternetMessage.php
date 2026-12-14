<?php

namespace App\Mail;

use RuntimeException;

class InternetMessage
{
    /** @return array<string,string> */
    public function headers(string $raw): array
    {
        $header = preg_split('/\r?\n\r?\n/', $raw, 2)[0];
        if (strlen($header) > 65536) {
            throw new RuntimeException('Header too long');
        }
        $fields = iconv_mime_decode_headers($header, ICONV_MIME_DECODE_CONTINUE_ON_ERROR, 'UTF-8') ?: [];

        return array_change_key_case(array_map(fn (string|array $v): string => is_array($v) ? implode(', ', $v) : $v, $fields));
    }

    /** @return list<string> */
    public function addresses(string $header): array
    {
        preg_match_all('/[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}/i', $header, $matches);

        return array_values(array_unique(array_filter($matches[0], fn (string $s): bool => (bool) filter_var($s, FILTER_VALIDATE_EMAIL))));
    }

    public function text(string $raw, int $depth = 0): string
    {
        if ($depth > 5) {
            throw new RuntimeException('Too many nested parts');
        }
        $headers = $this->headers($raw);
        $body = preg_split('/\r?\n\r?\n/', $raw, 2)[1] ?? '';
        $type = $headers['content-type'] ?? 'text/plain';
        if (str_starts_with(strtolower($type), 'multipart/') && preg_match('/boundary="?([^";\s]+)/i', $type, $match)) {
            $parts = explode('--'.$match[1], $body, 40);
            array_shift($parts);
            foreach ($parts as $part) {
                if (str_starts_with($part, '--')) {
                    break;
                }
                $value = $this->text(ltrim($part), $depth + 1);
                if ($value !== '') {
                    return $value;
                }
            }

            return '';
        }
        if (! preg_match('#^text/(plain|html)#i', $type) || stripos($headers['content-disposition'] ?? '', 'attachment') !== false) {
            return '';
        }
        $decoded = match (strtolower($headers['content-transfer-encoding'] ?? '')) {
            'base64' => base64_decode($body, true) ?: '','quoted-printable' => quoted_printable_decode($body),default => $body
        };
        if (preg_match('/charset="?([\w.-]+)/i', $type, $charset)) {
            $decoded = mb_convert_encoding($decoded, 'UTF-8', $charset[1]);
        }
        if (str_starts_with(strtolower($type), 'text/html')) {
            $decoded = html_entity_decode(strip_tags(preg_replace('#<(br|/p|/div)\b[^>]*>#i', "\n", $decoded)), ENT_QUOTES | ENT_HTML5);
        }

        return mb_substr(trim(mb_scrub($decoded)),0,100000);
    }
}
