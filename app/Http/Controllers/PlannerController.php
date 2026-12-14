<?php

namespace App\Http\Controllers;

use App\Calendar\CalendarFile;
use App\Scheduling\LocalTime;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class PlannerController extends Controller
{
    public function store(Request $request, CalendarFile $calendar): RedirectResponse
    {
        if ($request->hasFile('ics')) {
            $request->validate(['ics' => ['file', 'max:64', 'extensions:ics']]);
            $request->replace($calendar->read($request->file('ics')->get()));
        }
        $data = $request->validate(['kind' => ['required', 'in:tasks,calendar'], 'title' => ['required', 'string', 'max:200'], 'description' => ['nullable', 'string', 'max:5000'], 'location' => ['nullable', 'string', 'max:200'], 'timezone' => ['required', 'timezone:all'], 'when' => ['required', 'date_format:Y-m-d\TH:i'], 'minutes' => ['required', 'integer', 'min:1', 'max:1440'], 'repeat' => ['required', 'in:none,daily,weekly'], 'remind' => ['nullable', 'integer', 'between:0,1440'], 'all_day' => ['boolean'], 'done' => ['boolean'], 'message_id' => ['nullable', 'integer']]);
        $user = $request->user()->id;
        if (! empty($data['message_id'])) {
            DB::table('messages')->join('mail_accounts', 'mail_accounts.id', '=', 'messages.mail_account_id')->where('mail_accounts.user_id', $user)->where('messages.id', $data['message_id'])->firstOrFail();
        }
        $data['starts_at'] = LocalTime::utc(! empty($data['all_day']) ? substr($data['when'], 0, 10).'T00:00' : $data['when'], $data['timezone']);
        unset($data['when']);
        if ($id = $request->integer('id')) {
            $query = DB::table('planner_items')->where('user_id', $user)->where('id', $id);
            $query->firstOrFail();
            $query->update($data);
        } else {
            DB::table('planner_items')->insert($data + ['user_id' => $user]);
        }

        return back();
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $request->validate(['skip' => ['nullable', 'date_format:Y-m-d']]);
        DB::transaction(function () use ($id, $request): void {
            $query = DB::table('planner_items')->where('user_id', $request->user()->id)->where('id', $id);
            $item = $query->lockForUpdate()->firstOrFail();
            if ($skip = $request->input('skip')) {
                $dates = json_decode($item->exceptions ?? '[]', true);
                $dates[] = $skip;
                $query->update(['exceptions' => json_encode(array_values(array_unique($dates)))]);
            } else {
                $query->delete();
            }
        });

        return back();
    }

    public function export(Request $request, int $id, CalendarFile $calendar): Response
    {
        $event = DB::table('planner_items')->where('user_id', $request->user()->id)->where('id', $id)->firstOrFail();

        return response($calendar->export($event), 200, ['Content-Type' => 'text/calendar', 'Content-Disposition' => 'attachment; filename="event.ics"']);
    }
}
