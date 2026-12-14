<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ComposeRequest extends FormRequest
{
    public function rules(): array
    {
        $required = $this->input('mode') === 'draft' ? 'nullable' : 'required';

        return [
            'mode' => ['required', 'in:draft,now,later'], 'token' => ['required', 'uuid'], 'revision' => ['required', 'integer', 'min:0'],
            'account' => ['required', 'integer'], 'to' => [$required, 'string', 'max:1500'], 'cc' => ['nullable', 'string', 'max:1500'], 'bcc' => ['nullable', 'string', 'max:1500'],
            'subject' => [$required, 'string', 'max:250', 'not_regex:/[\r\n]/'], 'body' => [$required, 'string', 'max:50000'],
            'timezone' => ['required', 'timezone:all'], 'when' => [Rule::requiredIf($this->input('mode') === 'later'), 'nullable', 'date_format:Y-m-d\TH:i'],
            'reply' => ['nullable', 'integer'], 'files' => ['nullable', 'array', 'max:4'],
            'files.*' => ['file', 'max:2048', 'mimes:pdf,png,jpg,jpeg,txt,csv,docx,xlsx', 'extensions:pdf,png,jpg,jpeg,txt,csv,docx,xlsx'],
            'clear_files' => ['boolean'],
        ];
    }

    /** @return array{to:list<string>,cc:list<string>,bcc:list<string>} */
    public function addresses(): array
    {
        $addresses = [];
        $seen = [];
        foreach (['to', 'cc', 'bcc'] as $field) {
            $addresses[$field] = [];
            foreach (explode(',', (string) $this->input($field)) as $value) {
                $email = trim($value);
                if ($email === '') {
                    continue;
                }
                if ($this->input('mode') !== 'draft' && (! filter_var($email, FILTER_VALIDATE_EMAIL) || isset($seen[strtolower($email)]))) {
                    throw ValidationException::withMessages([$field => 'Use distinct email addresses separated by commas.']);
                }
                $seen[strtolower($email)] = true;
                $addresses[$field][] = $email;
            }
        }
        if ($this->input('mode') !== 'draft' && (! $addresses['to'] || count($seen) > 20)) {
            throw ValidationException::withMessages(['to' => 'Include a To address and up to 20 recipients in total.']);
        }

        return $addresses;
    }
}
