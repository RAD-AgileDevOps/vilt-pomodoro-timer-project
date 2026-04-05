<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PomodoroSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',               // 'work' | 'short' | 'long'
        'duration_minutes',   // how long the session was configured for
        'completed_at',       // when it ended
    ];

    protected $casts = [
        'completed_at' => 'datetime',
    ];

    /**
     * Scope: only completed work sessions.
     */
    public function scopeWorkSessions($query)
    {
        return $query->where('type', 'work');
    }
}
