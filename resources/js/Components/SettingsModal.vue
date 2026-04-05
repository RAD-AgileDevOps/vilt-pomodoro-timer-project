<template>
  <!--
    SettingsModal.vue
    Accessible modal for configuring timer durations.
    Emits 'save' with the new config object, 'close' to dismiss.
  -->
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/60 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        @click.self="$emit('close')"
        @keydown.esc="$emit('close')"
      >
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 scale-95 translate-y-2"
          enter-to-class="opacity-100 scale-100 translate-y-0"
        >
          <div
            v-if="open"
            class="w-full max-w-sm rounded-2xl bg-stone-900 border border-white/10 p-7 shadow-2xl"
          >
            <!-- Header -->
            <div class="flex items-center justify-between mb-6">
              <h2 id="settings-title" class="font-display text-xl font-semibold text-stone-100">
                Settings
              </h2>
              <button
                class="flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 border border-white/10 text-stone-400 hover:text-stone-100 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                aria-label="Close settings"
                @click="$emit('close')"
              >
                <svg class="w-4 h-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </button>
            </div>

            <!-- Time settings -->
            <p class="text-xs font-medium uppercase tracking-widest text-stone-500 mb-3">
              Duration (minutes)
            </p>

            <div class="divide-y divide-white/5">
              <div
                v-for="(label, key) in fields"
                :key="key"
                class="flex items-center justify-between py-3"
              >
                <label :for="`cfg-${key}`" class="text-sm text-stone-300">
                  {{ label }}
                </label>
                <div class="flex items-center gap-3" role="group" :aria-label="`${label} duration`">
                  <button
                    class="w-7 h-7 rounded-lg bg-white/5 border border-white/10 text-stone-300 text-lg flex items-center justify-center hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                    :aria-label="`Decrease ${label}`"
                    @click="adjust(key, -1)"
                  >−</button>

                  <span
                    :id="`cfg-${key}`"
                    class="font-display text-xl font-semibold text-stone-100 w-8 text-center tabular-nums"
                    :aria-label="`${draft[key]} minutes`"
                  >
                    {{ draft[key] }}
                  </span>

                  <button
                    class="w-7 h-7 rounded-lg bg-white/5 border border-white/10 text-stone-300 text-lg flex items-center justify-center hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                    :aria-label="`Increase ${label}`"
                    @click="adjust(key, 1)"
                  >+</button>
                </div>
              </div>
            </div>

            <!-- Save -->
            <button
              class="mt-6 w-full rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-semibold text-sm uppercase tracking-widest py-3.5 transition-colors shadow-lg shadow-orange-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
              @click="save"
            >
              Save Changes
            </button>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  open:   { type: Boolean, required: true },
  config: { type: Object,  required: true },
});

const emit = defineEmits(['save', 'close']);

const fields = { work: 'Focus', short: 'Short Break', long: 'Long Break' };

// Local draft — only applied on save
const draft = ref({ ...props.config });

watch(() => props.config, (c) => { draft.value = { ...c }; }, { deep: true });

const limits = { work: [1, 90], short: [1, 30], long: [5, 60] };

function adjust(key, delta) {
  const [min, max] = limits[key];
  draft.value[key] = Math.min(max, Math.max(min, draft.value[key] + delta));
}

function save() {
  emit('save', { ...draft.value });
}
</script>
