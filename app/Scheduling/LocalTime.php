<?php

namespace App\Scheduling;

use Carbon\CarbonImmutable;
use DateTimeZone;
use Illuminate\Validation\ValidationException;

final class LocalTime
{
    public static function utc(string $local, string $zone, string $key = 'when'): CarbonImmutable
    {
        $wall = CarbonImmutable::createFromFormat('!Y-m-d\TH:i', $local, 'UTC');
        $timezone = new DateTimeZone($zone);
        $offsets = array_unique(array_column($timezone->getTransitions($wall->timestamp - 172800, $wall->timestamp + 172800) ?: [], 'offset'));
        $matches = [];
        foreach ($offsets as $offset) {
            $candidate = $wall->subSeconds($offset);
            if ($candidate->setTimezone($timezone)->format('Y-m-d\TH:i') === $local) {
                $matches[] = $candidate;
            }
        }
        if (count($matches) !== 1) {
            throw ValidationException::withMessages([$key => 'This local time is skipped or repeated. Choose another time or enter it in UTC.']);
        }

        return $matches[0];
    }

    public static function future(?string $local, string $zone): CarbonImmutable
    {
        if (! $local) {
            return CarbonImmutable::now('UTC');
        }
        $utc = self::utc($local, $zone);
        if ($utc->isPast()) {
            throw ValidationException::withMessages(['when' => 'Choose a future time.']);
        }

        return $utc;
    }
}
