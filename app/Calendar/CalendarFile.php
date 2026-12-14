<?php

namespace App\Calendar;

use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class CalendarFile
{
    public function export(object $event): string
    {
        $date = CarbonImmutable::parse($event->starts_at, 'UTC');
        $escape = fn (?string $s): string => str_replace(['\\', "\r", "\n", ',', ';'], ['\\\\', '', '\\n', '\\,', '\\;'], $s ?? '');
        $lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Airmark//Calendar//EN', 'BEGIN:VEVENT', 'UID:'.$event->id.'@airmark.local', 'DTSTAMP:'.now()->utc()->format('Ymd\THis\Z'), 'SUMMARY:'.$escape($event->title), 'DESCRIPTION:'.$escape($event->description), 'LOCATION:'.$escape($event->location)];
        if ($event->all_day) {
            $local = $date->setTimezone($event->timezone);
            $lines[] = 'DTSTART;VALUE=DATE:'.$local->format('Ymd');
            $lines[] = 'DTEND;VALUE=DATE:'.$local->addDay()->format('Ymd');
        } else {
            $lines[] = 'DTSTART:'.$date->format('Ymd\THis\Z');
            $lines[] = 'DTEND:'.$date->addMinutes($event->minutes)->format('Ymd\THis\Z');
        }
        if ($event->repeat !== 'none') {
            $lines[] = 'RRULE:FREQ='.strtoupper($event->repeat);
            foreach (json_decode($event->exceptions ?? '[]', true) as $skip) {
                $except = CarbonImmutable::parse($skip, $event->timezone)->setTimeFrom($date->setTimezone($event->timezone));
                $lines[] = $event->all_day ? 'EXDATE;VALUE=DATE:'.$except->format('Ymd') : 'EXDATE:'.$except->utc()->format('Ymd\THis\Z');
            }
        }

        return implode("\r\n", [...$lines, 'END:VEVENT', 'END:VCALENDAR', '']);
    }

    public function read(string $raw): array
    {
        $raw = preg_replace('/\r?\n[ \t]/', '', $raw);
        if (substr_count($raw, 'BEGIN:VEVENT') !== 1 || preg_match('/^(METHOD|RRULE|EXDATE|RECURRENCE-ID)[;:]/mi', $raw) || ! preg_match('/^DTSTART:(\d{8}T\d{6}Z)\r?$/m', $raw, $start) || ! preg_match('/^DTEND:(\d{8}T\d{6}Z)\r?$/m', $raw, $end) || ! preg_match('/^SUMMARY:([^\r\n]+)/m', $raw, $title)) {
            throw ValidationException::withMessages(['ics' => 'Import one non-recurring UTC event with a start, end and summary.']);
        }
        $date = CarbonImmutable::createFromFormat('Ymd\THis\Z', $start[1], 'UTC');
        $finish = CarbonImmutable::createFromFormat('Ymd\THis\Z', $end[1], 'UTC');

        return ['kind' => 'calendar', 'title' => str_replace(['\\,', '\\;'], [',', ';'], $title[1]), 'when' => $date->format('Y-m-d\TH:i'), 'timezone' => 'UTC', 'minutes' => (int) $date->diffInMinutes($finish), 'repeat' => 'none'];
    }
}
