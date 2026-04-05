import { ref, computed, watch, onUnmounted } from 'vue';

/*
|--------------------------------------------------------------------------
| useTimer — Composable
|--------------------------------------------------------------------------
| Encapsulates all timer state and logic.
| Used by the Pomodoro/Index page component.
| Follows Vue 3 Composition API best practices.
|--------------------------------------------------------------------------
*/

export const MODES = {
    work:  { key: 'work',  label: 'Focus',       shortLabel: 'Focus'       },
    short: { key: 'short', label: 'Short Break',  shortLabel: 'Short Brk'  },
    long:  { key: 'long',  label: 'Long Break',   shortLabel: 'Long Brk'   },
};

export const RING_CIRCUMFERENCE = 2 * Math.PI * 124;

export function useTimer(initialConfig, onSessionComplete) {
    const cfg          = ref({ ...initialConfig });
    const mode         = ref('work');
    const running      = ref(false);
    const secondsLeft  = ref(cfg.value.work * 60);
    const sessionsInCycle = ref(0);   // resets every 4 work sessions
    const totalWork    = ref(0);
    const totalMinutes = ref(0);

    let ticker = null;

    // ── Computed ────────────────────────────────────────────────────────
    const totalSeconds = computed(() => cfg.value[mode.value] * 60);

    const progress = computed(() =>
        RING_CIRCUMFERENCE * (1 - secondsLeft.value / totalSeconds.value)
    );

    const timeDisplay = computed(() => {
        const m = String(Math.floor(secondsLeft.value / 60)).padStart(2, '0');
        const s = String(secondsLeft.value % 60).padStart(2, '0');
        return `${m}:${s}`;
    });

    const btnLabel = computed(() => {
        if (running.value) return 'Pause';
        if (secondsLeft.value < totalSeconds.value && secondsLeft.value > 0) return 'Resume';
        return 'Start';
    });

    const sessionDots = computed(() =>
        Array.from({ length: 4 }, (_, i) => ({
            filled:  i < sessionsInCycle.value,
            current: running.value && mode.value === 'work' && i === sessionsInCycle.value,
        }))
    );

    // ── Methods ──────────────────────────────────────────────────────────
    function switchMode(newMode) {
        mode.value        = newMode;
        secondsLeft.value = cfg.value[newMode] * 60;
    }

    function handleSessionEnd() {
        stop();
        playChime();

        if (mode.value === 'work') {
            totalWork.value++;
            totalMinutes.value += cfg.value.work;
            sessionsInCycle.value++;

            onSessionComplete?.({ type: 'work', duration: cfg.value.work });

            if (sessionsInCycle.value >= 4) {
                sessionsInCycle.value = 0;
                switchMode('long');
            } else {
                switchMode('short');
            }
        } else {
            onSessionComplete?.({ type: mode.value, duration: cfg.value[mode.value] });
            switchMode('work');
        }
    }

    function tick() {
        if (secondsLeft.value <= 0) { handleSessionEnd(); return; }
        secondsLeft.value--;
    }

    function start() {
        if (running.value) return;
        running.value = true;
        ticker = setInterval(tick, 1000);
    }

    function stop() {
        clearInterval(ticker);
        ticker = null;
        running.value = false;
    }

    function toggleRunning() {
        running.value ? stop() : start();
    }

    function reset() {
        stop();
        secondsLeft.value = cfg.value[mode.value] * 60;
    }

    function setMode(m) {
        stop();
        switchMode(m);
    }

    function skip() {
        stop();
        if (mode.value === 'work') {
            sessionsInCycle.value = Math.min(sessionsInCycle.value + 1, 4);
            if (sessionsInCycle.value >= 4) { sessionsInCycle.value = 0; switchMode('long'); }
            else switchMode('short');
        } else {
            switchMode('work');
        }
    }

    function applyConfig(newCfg) {
        cfg.value = { ...newCfg };
        stop();
        secondsLeft.value = cfg.value[mode.value] * 60;
    }

    // ── Audio ─────────────────────────────────────────────────────────────
    function playChime() {
        try {
            const ctx   = new (window.AudioContext || window.webkitAudioContext)();
            const notes = mode.value === 'work'
                ? [523.25, 659.25, 783.99]   // ascending: break time!
                : [783.99, 659.25, 523.25];   // descending: back to work

            notes.forEach((freq, i) => {
                const osc  = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.frequency.value = freq;
                osc.type = 'sine';
                const t = ctx.currentTime + i * 0.22;
                gain.gain.setValueAtTime(0, t);
                gain.gain.linearRampToValueAtTime(0.2, t + 0.04);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
                osc.start(t);
                osc.stop(t + 0.55);
            });
            setTimeout(() => ctx.close(), 2500);
        } catch (_) { /* AudioContext blocked — fail silently */ }
    }

    // ── Update browser tab title ──────────────────────────────────────────
    watch([timeDisplay, mode], ([time, m]) => {
        document.title = `${time} · ${MODES[m].label} — Pomo`;
    });

    // ── Cleanup ───────────────────────────────────────────────────────────
    onUnmounted(() => stop());

    return {
        cfg, mode, running, secondsLeft, totalWork, totalMinutes, sessionsInCycle,
        progress, timeDisplay, btnLabel, sessionDots, RING_CIRCUMFERENCE,
        toggleRunning, reset, skip, setMode, applyConfig,
    };
}
