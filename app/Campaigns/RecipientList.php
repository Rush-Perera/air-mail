<?php

namespace App\Campaigns;

use App\Mail\InternetMessage;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;
use ZipArchive;

class RecipientList
{
    public function __construct(private InternetMessage $parser) {}

    /** @return list<array{email:string,subject:string,body:string}> */
    public function read(UploadedFile $file, string $column, string $subject, string $body): array
    {
        $extension = strtolower($file->getClientOriginalExtension());
        $list = [];
        if ($extension === 'csv') {
            $stream = fopen($file->getRealPath(), 'rb');
            $keys = fgetcsv($stream, escape: '') ?: [];
            $keys = array_map(fn (?string $key): string => trim((string) $key, "\xEF\xBB\xBF \t"), $keys);
            if (! in_array($column, $keys, true) || count($keys) !== count(array_unique($keys)) || count($keys) > 40) {
                $this->invalid('Check the email column name and unique CSV headings.');
            }
            while (($values = fgetcsv($stream, escape: '')) !== false) {
                $line = count($list) + 2;
                if (count($values) !== count($keys)) {
                    $this->invalid("Invalid column count on row $line.");
                }
                $row = array_combine($keys, $values);
                $render = function (string $template) use ($row, $line): string {
                    return preg_replace_callback('/\{\{([^{}]+)\}\}/', function (array $match) use ($row, $line): string {
                        $key = trim($match[1]);
                        if (trim($row[$key] ?? '') === '') {
                            $this->invalid("Missing $key on row $line.");
                        }

                        return $row[$key];
                    }, $template);
                };
                $this->add($list, $row[$column] ?? '', $render($subject), $render($body));
            }
        } elseif ($extension === 'eml') {
            $this->eml($list, $file->get());
        } elseif ($extension === 'zip') {
            $zip = new ZipArchive;
            if ($zip->open($file->getRealPath()) !== true || $zip->numFiles > 100) {
                $this->invalid('Invalid or oversized archive.');
            }
            $total = 0;
            for ($i = 0; $i < $zip->numFiles; $i++) {
                $stat = $zip->statIndex($i);
                if (! $stat || ! preg_match('/^[\w .()-]+\.eml$/iD', $stat['name']) || str_contains($stat['name'], '..') || ($total += $stat['size']) > 2000000 || $stat['size'] > 100000) {
                    $this->invalid('Use flat ZIP files with small EML entries only.');
                }
                $this->eml($list, $zip->getFromIndex($i, 100001) ?: '');
            }
            $zip->close();
        }
        if (! $list) {
            $this->invalid('No supported recipients found.');
        }

        return array_values($list);
    }

    private function eml(array &$list, string $raw): void
    {
        $headers = $this->parser->headers($raw);
        $to = $this->parser->addresses($headers['to'] ?? '');
        if (count($to) !== 1 || isset($headers['cc']) || isset($headers['bcc']) || isset($headers['content-disposition']) || ! str_starts_with(strtolower($headers['content-type'] ?? 'text/plain'), 'text/plain')) {
            $this->invalid('Only single-recipient plain-text EML without attachments is supported.');
        }
        $this->add($list, $to[0], $headers['subject'] ?? '', $this->parser->text($raw));
    }

    private function add(array &$list, string $email, string $subject, string $body): void
    {
        $email = strtolower(trim($email));
        if (isset($list[$email]) || ! filter_var($email, FILTER_VALIDATE_EMAIL) || ! trim($subject) || ! trim($body) || preg_match('/[\r\n]/', $subject) || mb_strlen($subject) > 250 || strlen($body) > 10000 || count($list) >= 100 || ! mb_check_encoding([$body, $subject])) {
            $this->invalid('Check recipient '.(count($list) + 1).' for duplicate address, invalid content or exceeded limits.');
        }
        $list[$email] = compact('email', 'subject', 'body');
    }

    private function invalid(string $message): never
    {
        throw ValidationException::withMessages(['file' => $message]);
    }
}
