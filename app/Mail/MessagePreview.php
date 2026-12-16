<?php

namespace App\Mail;

use ValueError;

/** Keep MIME content separate from the safe text used in lists, search and replies. */
final class MessagePreview
{
    public function __construct(private InternetMessage $parser) {}

    /** @return array{body:string,html:?string,images:array<string,string>} */
    public function extract(string $raw): array
    {
        $plain = $html = null;
        $images = [];
        $remaining = 128;
        $imageBytes = 0;
        foreach ($this->parts($raw, 0, $remaining) as [$headers, $type, $bytes]) {
            if (str_starts_with($type, 'image/')) {
                $id = trim($headers['content-id'] ?? '', "<> \t");
                if ($id === '' || strlen($id) > 512 || $imageBytes + strlen($bytes) > 3145728) {
                    continue;
                }
                $info = @getimagesizefromstring($bytes);
                if (! $info || $info['mime'] !== $type || $info[0] * $info[1] > 24000000) {
                    continue;
                }
                $imageBytes += strlen($bytes);
                $images[$id] = 'data:'.$type.';base64,'.base64_encode($bytes);

                continue;
            }
            if (preg_match('/charset\s*=\s*["\x27]?([\w.-]+)/i', $headers['content-type'] ?? '', $m)) {
                try {
                    $bytes = mb_convert_encoding($bytes, 'UTF-8', $m[1]);
                } catch (ValueError) {
                    // Preserve readable text if a sender used a nonstandard charset.
                }
            }
            $value = trim(mb_scrub($bytes, 'UTF-8'));
            if ($value === '') {
                continue;
            }
            if ($type === 'text/plain') {
                $plain ??= $value;
            } elseif (strlen($value) <= 2097152) {
                $html ??= $value;
            } elseif ($plain === null) {
                $plain = $this->asText($value);
            }
        }
        $text = $plain ?? $this->asText($html ?? '');

        return [
            'body' => mb_substr($text !== '' ? $text : 'No text content.', 0, 100000),
            'html' => $html,
            'images' => $html === null ? [] : $images,
        ];
    }

    private function asText(string $html): string
    {
        $html = preg_replace('~<(style|script|head|title)\b[^>]*>.*?</\1\s*>~is', '', $html) ?? '';
        $html = preg_replace('~<(br|/p|/div|/li|/tr|/h[1-6])\b[^>]*>~i', "\n", $html) ?? '';

        return trim(html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
    }

    /** @return \Generator<int,array{array<string,string>,string,string}> */
    private function parts(string $raw, int $depth, int &$remaining): \Generator
    {
        if ($depth > 10 || --$remaining < 0) {
            return;
        }
        $headers = $this->parser->headers($raw);
        $contentType = $headers['content-type'] ?? 'text/plain';
        $type = strtolower(trim(explode(';', $contentType, 2)[0]));
        $image = in_array($type, ['image/jpeg', 'image/png', 'image/gif', 'image/webp'], true);
        if (! $image && preg_match('/^\s*attachment\b/i', $headers['content-disposition'] ?? '')) {
            return;
        }
        $body = preg_split('/\r?\n\r?\n/', $raw, 2)[1] ?? '';
        if (str_starts_with($type, 'multipart/')) {
            if (! preg_match('/\bboundary\s*=\s*(?:"([^"]{1,200})"|([^;\s]{1,200}))/i', $contentType, $m)) {
                return;
            }
            $boundary = preg_quote($m[1] !== '' ? $m[1] : $m[2], '~');
            $parts = preg_split('~^--'.$boundary.'(--)?[ \t]*\r?$~m', $body, 130, PREG_SPLIT_DELIM_CAPTURE) ?: [];
            foreach (array_slice($parts, 1) as $part) {
                if ($part === '--' || $remaining <= 0) {
                    break;
                }
                yield from $this->parts(ltrim($part, "\r\n"), $depth + 1, $remaining);
            }

            return;
        }
        if (! $image && ! in_array($type, ['text/plain', 'text/html'], true)) {
            return;
        }
        $bytes = match (strtolower(trim($headers['content-transfer-encoding'] ?? ''))) {
            'base64' => base64_decode($body, true),
            'quoted-printable' => quoted_printable_decode($body),
            default => $body,
        };
        if ($bytes !== false) {
            yield [$headers, $type, $bytes];
        }
    }
}
