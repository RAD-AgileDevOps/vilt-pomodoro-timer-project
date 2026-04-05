<template>
  <!--
    Pages/Pomodoro/Index.vue — Inertia Page Component
    ─────────────────────────────────────────────────
    This IS the page. Laravel's PomodoroController::index() returns
    Inertia::render('Pomodoro/Index', [...props]) which maps directly here.
    Props are injected by Inertia's Vue adapter — no Vuex/Pinia needed.
  -->

  <!-- Inertia Head: sets <title> and <meta> in app.blade.php -->
  <Head :title="timeDisplay + ' · ' + modeConfig.label" />

  <div
    class="min-h-svh flex flex-col items-center justify-center px-5 py-10 transition-colors duration-700 relative overflow-hidden"
    :class="bgClass"
  >
    <!-- Ambient radial glow (purely decorative) -->
    <div
      class="pointer-events-none absolute inset-0 opacity-30 transition-all duration-700"
      :style="{ background: `radial-gradient(ellipse 70% 70% at 50% 50%, ${glowColor} 0%, transparent 70%)` }"
      aria-hidden="true"
    />

    <div class="relative z-10 w-full max-w-md flex flex-col items-center gap-0">

      <!-- ── Header ──────────────────────────────────────── -->
      <header class="w-full flex items-center justify-between mb-8" role="banner">
        <div class="flex items-center gap-2.5" aria-label="Pomo focus timer">
          <span
            class="w-2.5 h-2.5 rounded-full transition-colors duration-700 animate-pulse"
            :class="dotClass"
            aria-hidden="true"
          />
          <span class="font-display text-xl font-semibold text-stone-100 tracking-tight">
            Pomo
          </span>
        </div>

        <button
          class="flex items-center justify-center w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-stone-400 hover:text-stone-100 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-orange-400"
          aria-label="Open settings"
          title="Settings"
          @click="showSettings = true"
        >
          <svg class="w-4.5 h-4.5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="3" stroke="currentColor" stroke-width="1.5"/>
            <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.22 4.22l1.42 1.42M14.36 14.36l1.42 1.42M4.22 15.78l1.42-1.42M14.36 5.64l1.42-1.42"
              stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>
      </header>

      <!-- ── Mode Tabs ───────────────────────────────────── -->
      <nav
        class="flex gap-1 bg-black/25 border border-white/8 rounded-2xl p-1.5 mb-10 w-full max-w-sm"
        role="tablist"
        aria-label="Timer mode"
      >
        <button
          v-for="(m, key) in MODES"
          :key="key"
          :class="[
            'flex-1 py-2 px-2 rounded-xl text-xs font-semibold uppercase tracking-widest transition-all duration-200',
            mode === key
              ? `${tabActiveClass} text-white shadow-md`
              : 'text-stone-500 hover:text-stone-300 bg-transparent',
          ]"
          role="tab"
          :aria-selected="mode === key"
          :aria-label="`Switch to ${m.label} mode`"
          @click="setMode(key)"
        >
          {{ m.shortLabel }}
        </button>
      </nav>

      <!-- ── Timer Ring ──────────────────────────────────── -->
      <div
        class="relative flex items-center justify-center mb-10"
        style="width: 280px; height: 280px;"
        role="timer"
        :aria-label="`${modeConfig.label} — ${timeDisplay} remaining`"
      >
        <svg
          class="-rotate-90 absolute inset-0 w-full h-full"
          viewBox="0 0 280 280"
          aria-hidden="true"
        >
          <!-- Track -->
          <circle class="fill-none stroke-white/5" stroke-width="5" cx="140" cy="140" r="124"/>
          <!-- Progress -->
          <circle
            class="fill-none transition-[stroke-dashoffset] duration-1000 ease-linear transition-[stroke] duration-700"
            :class="ringStrokeClass"
            stroke-width="5"
            stroke-linecap="round"
            cx="140" cy="140" r="124"
            :stroke-dasharray="RING_CIRCUMFERENCE"
            :stroke-dashoffset="progress"
            :style="{ filter: `drop-shadow(0 0 7px ${glowColor})` }"
          />
        </svg>

        <div class="relative z-10 flex flex-col items-center gap-1">
          <span
            class="font-display font-light text-stone-100 leading-none tracking-tight tabular-nums transition-all duration-700"
            style="font-size: 4.5rem;"
            aria-live="off"
          >
            {{ timeDisplay }}
          </span>
          <span
            class="text-xs font-semibold uppercase tracking-widest transition-colors duration-700"
            :class="accentTextClass"
          >
            {{ modeConfig.label }}
          </span>
        </div>
      </div>

      <!-- ── Controls ────────────────────────────────────── -->
      <div
        class="flex items-center gap-4 mb-10"
        role="group"
        aria-label="Timer controls"
      >
        <!-- Reset -->
        <button
          class="flex items-center justify-center w-11 h-11 rounded-xl bg-white/5 border border-white/10 text-stone-400 hover:text-stone-100 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          aria-label="Reset timer (R)"
          title="Reset (R)"
          @click="reset"
        >
          <svg class="w-4.5 h-4.5" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M3 9a6 6 0 1 1 1.5 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M3 13V9h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <!-- Start / Pause / Resume -->
        <button
          class="px-12 py-4 rounded-2xl font-semibold text-sm uppercase tracking-widest text-white transition-all duration-200 shadow-lg hover:brightness-110 hover:-translate-y-px active:translate-y-0 active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          :class="mainBtnClass"
          :aria-label="`${btnLabel} timer`"
          :aria-pressed="running"
          @click="toggleRunning"
        >
          {{ btnLabel }}
        </button>

        <!-- Skip -->
        <button
          class="flex items-center justify-center w-11 h-11 rounded-xl bg-white/5 border border-white/10 text-stone-400 hover:text-stone-100 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          aria-label="Skip to next session"
          @click="skip"
        >
          <svg class="w-4.5 h-4.5" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M4 4l7 5-7 5V4z" fill="currentColor" opacity=".6"/>
            <path d="M14 4v10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>
      </div>

      <!-- ── Session Dots ────────────────────────────────── -->
      <SessionDots
        :dots="sessionDots"
        :sessions-in-cycle="sessionsInCycle"
        :total-work="totalWork"
        class="mb-10"
      />

      <!-- ── Stats ───────────────────────────────────────── -->
      <div
        class="grid grid-cols-3 gap-3 w-full"
        role="region"
        aria-label="Session statistics"
      >
        <div class="rounded-2xl bg-white/4 border border-white/7 p-4 flex flex-col gap-1">
          <span class="font-display text-2xl font-semibold text-stone-100 leading-none">
            {{ totalWork }}
          </span>
          <span class="text-xs font-medium uppercase tracking-widest text-stone-600">Sessions</span>
        </div>
        <div class="rounded-2xl bg-white/4 border border-white/7 p-4 flex flex-col gap-1">
          <span class="font-display text-2xl font-semibold text-stone-100 leading-none">
            {{ totalMinutes }}
          </span>
          <span class="text-xs font-medium uppercase tracking-widest text-stone-600">Min Focused</span>
        </div>
        <div class="rounded-2xl bg-white/4 border border-white/7 p-4 flex flex-col gap-1">
          <span class="font-display text-2xl font-semibold text-stone-100 leading-none">
            {{ Math.floor(totalWork / 4) }}
          </span>
          <span class="text-xs font-medium uppercase tracking-widest text-stone-600">Cycles Done</span>
        </div>
      </div>

    </div><!-- /inner -->
  </div><!-- /page -->

  <!-- ── Settings Modal ─────────────────────────────────── -->
  <SettingsModal
    :open="showSettings"
    :config="cfg"
    @save="onSaveSettings"
    @close="showSettings = false"
  />
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { Head, router }    from '@inertiajs/vue3';
import { useTimer, MODES, RING_CIRCUMFERENCE } from '@/Composables/useTimer';
import TimerRing    from '@/Components/TimerRing.vue';
import SessionDots  from '@/Components/SessionDots.vue';
import SettingsModal from '@/Components/SettingsModal.vue';

/*
|--------------------------------------------------------------------------
| Inertia Page Props
| These come directly from PomodoroController::index() via Inertia::render().
| No Axios, no fetch — Inertia passes them as the component's props.
|--------------------------------------------------------------------------
*/
const props = defineProps({
  sessions:      { type: Array,  default: () => [] },
  totalSessions: { type: Number, default: 0 },
  totalMinutes:  { type: Number, default: 0 },
  config:        { type: Object, default: () => ({ work: 25, short: 5, long: 15 }) },
});

// ── Settings modal visibility ──────────────────────────────────────────
const showSettings = ref(false);

// ── Callback: fires when a session completes → POST to Laravel via Inertia
function onSessionComplete({ type, duration }) {
  router.post(
    route('pomodoro.store'),
    { type, duration_minutes: duration, completed_at: new Date().toISOString() },
    { preserveState: true, preserveScroll: true },
  );
}

// ── useTimer composable ─────────────────────────────────────────────────
const {
  cfg, mode, running, secondsLeft,
  totalWork, totalMinutes: totalMins, sessionsInCycle,
  progress, timeDisplay, btnLabel, sessionDots,
  toggleRunning, reset, skip, setMode, applyConfig,
} = useTimer(props.config, onSessionComplete);

// Seed totals from Laravel props (persisted sessions from DB)
totalWork.value    = props.totalSessions;
totalMins.value    = props.totalMinutes;

function onSaveSettings(newCfg) {
  applyConfig(newCfg);
  showSettings.value = false;
}

// ── Mode-driven Tailwind classes ────────────────────────────────────────
const modeConfig = computed(() => MODES[mode.value]);

const bgClass = computed(() => ({
  work:  'bg-stone-950',
  short: 'bg-[#0D1F14]',
  long:  'bg-[#0D1421]',
}[mode.value]));

const glowColor = computed(() => ({
  work:  'rgba(180,50,20,0.5)',
  short: 'rgba(30,100,60,0.5)',
  long:  'rgba(40,80,160,0.4)',
}[mode.value]));

const ringStrokeClass = computed(() => ({
  work:  'stroke-orange-400',
  short: 'stroke-emerald-400',
  long:  'stroke-blue-400',
}[mode.value]));

const accentTextClass = computed(() => ({
  work:  'text-orange-400',
  short: 'text-emerald-400',
  long:  'text-blue-400',
}[mode.value]));

const dotClass = computed(() => ({
  work:  'bg-orange-500',
  short: 'bg-emerald-500',
  long:  'bg-blue-500',
}[mode.value]));

const tabActiveClass = computed(() => ({
  work:  'bg-orange-500',
  short: 'bg-emerald-600',
  long:  'bg-blue-600',
}[mode.value]));

const mainBtnClass = computed(() => ({
  work:  'bg-orange-500 hover:bg-orange-400 shadow-orange-900/40 focus-visible:ring-orange-300',
  short: 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/40 focus-visible:ring-emerald-300',
  long:  'bg-blue-600 hover:bg-blue-500 shadow-blue-900/40 focus-visible:ring-blue-300',
}[mode.value]));

// ── Keyboard shortcuts ─────────────────────────────────────────────────
function onKey(e) {
  if (showSettings.value) return;
  if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); toggleRunning(); }
  if (e.code === 'KeyR') reset();
}

onMounted(() => window.addEventListener('keydown', onKey));
onUnmounted(() => window.removeEventListener('keydown', onKey));
</script>
