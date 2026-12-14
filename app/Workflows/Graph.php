<?php

namespace App\Workflows;

use Illuminate\Validation\ValidationException;

class Graph
{
    /** @return list<array{id:string,type:string,value:string,next:?string}> */
    public function validate(array $graph): array
    {
        if (! array_is_list($graph) || count($graph) < 2 || count($graph) > 16) {
            $this->reject();
        }
        $seen = [];
        foreach ($graph as $index => $node) {
            if (! is_array($node) || count($node) !== 4 || ! isset($node['id'],$node['type'],$node['value']) || ! array_key_exists('next', $node) ||
                ! is_string($node['id']) || ! preg_match('/^[\w-]{1,64}$/D', $node['id']) || isset($seen[$node['id']]) ||
                ! is_string($node['value']) || mb_strlen($node['value']) > 180 || $node['next'] !== ($graph[$index + 1]['id'] ?? null) ||
                ! in_array($node['type'], $index ? ['delay', 'approval', 'task', 'stop'] : ['manual'], true)) {
                $this->reject();
            }
            $seen[$node['id']] = true;
            if (match ($node['type']) {
                'task' => trim($node['value']) === '',
                'approval' => ($graph[$index + 1]['type'] ?? '') !== 'task',
                'delay' => ! ctype_digit($node['value']) || (int) $node['value'] < 1 || (int) $node['value'] > 1440,
                'stop' => $node['next'] !== null,
                default => false
            }) {
                $this->reject();
            }
        }

        return $graph;
    }

    public function digest(object $run, array $graph): string
    {
        return hash_hmac('sha256', json_encode([$run->id, $run->workflow_version_id, $run->step, $graph]), config('app.key'));
    }

    private function reject(): never
    {
        throw ValidationException::withMessages(['graph' => 'Use a unique linear path from Manual. Add task titles, delay 1–1440 minutes, put approval directly before a task and stop only at the end.']);
    }
}
