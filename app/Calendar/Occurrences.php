<?php

namespace App\Calendar;

use Carbon\CarbonImmutable;

class Occurrences
{
    /** @return list<array<string,mixed>> */
    public function between(object $event, CarbonImmutable $start, CarbonImmutable $end): array
    {
        $first = CarbonImmutable::parse($event->starts_at, 'UTC')->setTimezone($event->timezone);
        $skip = json_decode($event->exceptions ?? '[]', true);
        $step = match ($event->repeat) {
            'daily' => 1,'weekly' => 7,default => 0
        };
        $date = $first;
        if ($step && $first->lt($start)) {
            $days = (int) $first->startOfDay()->diffInDays($start->setTimezone($event->timezone)->startOfDay());
            $date = $first->addDays(intdiv(max(0, $days), $step) * $step);
        }
        $results = [];
        while ($date->lt($end)) {
            if ($date->gte($start) && ! in_array($date->toDateString(), $skip, true)) {
                $results[] = [...(array) $event, 'local' => $first->format('Y-m-d\TH:i'), 'occurrence' => $date->toDateString(), 'display' => $date->setTimezone('Asia/Colombo')->format('Y-m-d\TH:i'), 'utc' => $date->utc()->toDateTimeString()];
            }
            if (! $step) {
                break;
            }
            $date = $date->addDays($step)->setTime($first->hour, $first->minute);
        }

        return $results;
    }
}
