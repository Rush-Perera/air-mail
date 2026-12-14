<?php

namespace App\AI;

interface Provider
{
    /** @return array{answer:string,task:string,meeting:string} */
    public function suggest(int $user, int $message, string $request): array;
}
