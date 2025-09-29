<script setup lang="ts">
import { BPM_MIN, BPM_MAX } from '~/types/metronome'
import { formatTime } from '~/utils/music-theory'

const {
  state: metronomeState,
  toggle,
  setBpm,
  setVolume,
  tapTempo,
  reset,
  toggleAudible
} = useMetronome()

const bpmModel = computed({
  get: () => metronomeState.value.bpm,
  set: (value: number) => setBpm(value)
})

const volumeModel = computed({
  get: () => Math.round(metronomeState.value.volume * 100),
  set: (value: number) => setVolume(value / 100)
})

const playButtonIcon = computed(() =>
  metronomeState.value.isPlaying ? 'i-heroicons-pause-solid' : 'i-heroicons-play-solid'
)

const playButtonLabel = computed(() =>
  metronomeState.value.isPlaying ? 'Pause' : 'Start'
)

// Visual beat indicator
const beatIndicatorClass = computed(() => ({
  'bg-primary-500': metronomeState.value.currentBeat === 0,
  'bg-gray-400': metronomeState.value.currentBeat !== 0,
  'scale-110': metronomeState.value.isPlaying
}))
</script>

<template>
  <UCard>
    <template #header>
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold">Metronome</h3>
        <div class="flex items-center gap-2">
          <!-- Beat indicator -->
          <div
            class="w-3 h-3 rounded-full transition-all duration-100"
            :class="beatIndicatorClass"
          />
          <span class="text-sm text-gray-600">
            Beat {{ metronomeState.currentBeat + 1 }}
          </span>
        </div>
      </div>
    </template>

    <div class="space-y-4">
      <!-- BPM Control -->
      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="text-sm font-medium">BPM</label>
          <span class="text-2xl font-bold">{{ metronomeState.bpm }}</span>
        </div>
        <USlider
          v-model="bpmModel"
          :min="BPM_MIN"
          :max="BPM_MAX"
          :step="1"
        />
        <div class="flex justify-between text-xs text-gray-500 mt-1">
          <span>{{ BPM_MIN }}</span>
          <span>{{ BPM_MAX }}</span>
        </div>
      </div>

      <!-- Volume Control -->
      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="text-sm font-medium">Click Volume</label>
          <span class="text-sm">{{ volumeModel }}%</span>
        </div>
        <USlider
          v-model="volumeModel"
          :min="0"
          :max="100"
          :step="5"
        />
      </div>

      <!-- Audible Toggle -->
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium">Audible Clicks</label>
        <USwitch
          v-model="metronomeState.audible"
          @change="toggleAudible"
        />
      </div>

      <!-- Control Buttons -->
      <div class="grid grid-cols-3 gap-2">
        <UButton
          :icon="playButtonIcon"
          :label="playButtonLabel"
          :color="metronomeState.isPlaying ? 'yellow' : 'primary'"
          block
          @click="toggle"
        />
        <UButton
          icon="i-heroicons-stop-solid"
          label="Stop"
          color="gray"
          variant="outline"
          block
          :disabled="!metronomeState.isPlaying"
          @click="reset"
        />
        <UButton
          icon="i-heroicons-hand-raised-solid"
          label="Tap"
          color="gray"
          variant="outline"
          block
          @click="tapTempo"
        />
      </div>

      <!-- Quick BPM Presets -->
      <div>
        <label class="text-sm font-medium block mb-2">Quick Tempo</label>
        <div class="grid grid-cols-4 gap-1">
          <UButton
            v-for="tempo in [60, 80, 100, 120]"
            :key="tempo"
            :label="`${tempo}`"
            size="xs"
            :variant="metronomeState.bpm === tempo ? 'solid' : 'outline'"
            color="gray"
            @click="setBpm(tempo)"
          />
        </div>
      </div>
    </div>
  </UCard>
</template>