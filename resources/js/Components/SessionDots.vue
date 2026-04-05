<template>
  <!--
    SessionDots.vue
    Visualises the 4-session work cycle with dot indicators.
  -->
  <div
    class="flex flex-col items-center gap-2.5"
    role="status"
    :aria-label="`${sessionsInCycle} of 4 sessions completed in current cycle. ${totalWork} sessions total.`"
  >
    <p class="text-xs font-medium uppercase tracking-widest text-stone-600">
      Session Cycle
    </p>

    <div class="flex items-center gap-2.5" aria-hidden="true">
      <template v-for="(dot, i) in dots" :key="i">
        <div
          :class="[
            'w-2.5 h-2.5 rounded-full border transition-all duration-300',
            dot.filled  ? 'bg-orange-500 border-orange-400 shadow-[0_0_8px_rgba(234,88,12,0.5)]' : '',
            dot.current ? 'bg-transparent border-orange-400 animate-pulse' : '',
            !dot.filled && !dot.current ? 'bg-white/10 border-white/15' : '',
          ]"
          :title="dot.filled ? 'Completed' : dot.current ? 'In progress' : 'Pending'"
        />
        <div
          v-if="i < 3"
          class="w-4 h-px bg-white/10 rounded-full"
        />
      </template>
    </div>

    <p class="text-sm text-stone-500">
      <span class="font-display text-stone-300">{{ totalWork }}</span>
      session{{ totalWork !== 1 ? 's' : '' }} completed
    </p>
  </div>
</template>

<script setup>
defineProps({
  dots:           { type: Array,  required: true }, // [{filled, current}] x4
  sessionsInCycle:{ type: Number, required: true },
  totalWork:      { type: Number, required: true },
});
</script>
