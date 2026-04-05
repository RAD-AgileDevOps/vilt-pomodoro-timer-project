<?php

namespace App\Http\Controllers;

use App\Models\PomodoroSession;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PomodoroController extends Controller
{
    /**
     * Render the main Pomodoro timer page via Inertia.
     * Passes session history and default config as page props to Vue.
     */
    public function index(): Response
    {
        return Inertia::render('Pomodoro/Index', [
            'sessions'      => PomodoroSession::latest()->take(20)->get(),
            'totalSessions' => PomodoroSession::where('type', 'work')->count(),
            'totalMinutes'  => PomodoroSession::where('type', 'work')->sum('duration_minutes'),
            'config'        => [
                'work'  => 25,
                'short' => 5,
                'long'  => 15,
            ],
        ]);
    }

    /**
     * Store a completed Pomodoro session.
     * Called by Inertia router.post() from the Vue component.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'type'             => ['required', 'in:work,short,long'],
            'duration_minutes' => ['required', 'integer', 'min:1', 'max:120'],
            'completed_at'     => ['required', 'date'],
        ]);

        PomodoroSession::create($validated);

        return redirect()->back();
    }

    /**
     * Return full session history as an Inertia page.
     */
    public function history(): Response
    {
        return Inertia::render('Pomodoro/History', [
            'sessions' => PomodoroSession::latest()->paginate(15),
        ]);
    }

    /**
     * Clear all session history.
     */
    public function clearHistory()
    {
        PomodoroSession::truncate();
        return redirect()->back();
    }
}
