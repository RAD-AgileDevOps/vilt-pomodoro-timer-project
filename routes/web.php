<?php

use App\Http\Controllers\PomodoroController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes — Pomo VILT Application
| Inertia.js handles all routing responses as Inertia responses,
| not traditional Blade views. Each route returns an Inertia page.
|--------------------------------------------------------------------------
*/

Route::get('/', [PomodoroController::class, 'index'])->name('pomodoro.index');
Route::post('/sessions', [PomodoroController::class, 'store'])->name('pomodoro.store');
Route::get('/sessions', [PomodoroController::class, 'history'])->name('pomodoro.history');
Route::delete('/sessions', [PomodoroController::class, 'clearHistory'])->name('pomodoro.clear');
