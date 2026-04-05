<template>
  <!--
    TimerRing.vue
    Renders the SVG circular progress ring + timer display.
    Receives all values as props — no internal state.
  -->
  <div
    class="relative flex items-center justify-center"
    :style="{ width: size + 'px', height: size + 'px' }"
    role="timer"
    :aria-label="`${modeLabel} — ${timeDisplay} remaining`"
  >
    <!-- SVG Ring -->
    <svg
      class="absolute inset-0 w-full h-full -rotate-90"
      :viewBox="`0 0 ${size} ${size}`"
      aria-hidden="true"
    >
      <!-- Background track -->
      <circle
        class="fill-none stroke-white/5"
        stroke-width="5"
        :cx="center" :cy="center" :r="radius"
      />
      <!-- Progress arc -->
      <circle
        class="fill-none transition-[stroke-dashoffset] duration-1000 ease-linear"
        :class="strokeClass"
        stroke-width="5"
        stroke-linecap="round"
        :cx="center" :cy="center" :r="radius"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="progress"
        :style="{ filter: `drop-shadow(0 0 6px ${glowColor})` }"
      />
    </svg>

    <!-- Inner content -->
    <div class="relative z-10 flex flex-col items-center justify-center gap-1">
      <span
        class="font-display font-light tracking-tight leading-none transition-colors duration-500"
        :class="digitSizeClass"
        aria-live="off"
      >
        {{ timeDisplay }}
      </span>
      <span
        class="text-xs font-semibold uppercase tracking-widest transition-colors duration-500"
        :class="labelColorClass"
      >
        {{ modeLabel }}
      </span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  timeDisplay:  { type: String, required: true },
  modeLabel:    { type: String, required: true },
  progress:     { type: Number, required: true },
  circumference:{ type: Number, required: true },
  radius:       { type: Number, default: 124 },
  size:         { type: Number, default: 280 },
  strokeClass:  { type: String, default: 'stroke-orange-400' },
  labelColorClass: { type: String, default: 'text-orange-400' },
  glowColor:    { type: String, default: '#E8623A' },
  digitSizeClass: { type: String, default: 'text-7xl text-stone-100' },
});

const center = defineProps.size / 2; // fallback; parent controls via size prop
</script>
