<script setup lang="ts">
import type { WaveformType } from '~/types/metronome'

const {
  state: droneState,
  toggle,
  setVolume,
  setWaveform,
  setOctave,
  toggleAdditionalTone
} = useDrone()

const volumeModel = computed({
  get: () => Math.round(droneState.value.volume * 100),
  set: (value: number) => setVolume(value / 100)
})

const waveformOptions = [
  { value: 'sine' as WaveformType, label: 'Sine' },
  { value: 'square' as WaveformType, label: 'Square' },
  { value: 'sawtooth' as WaveformType, label: 'Sawtooth' },
  { value: 'triangle' as WaveformType, label: 'Triangle' }
]

const octaveModel = computed({
  get: () => droneState.value.octave,
  set: (value: number) => setOctave(value)
})

const playButtonIcon = computed(() =>
  droneState.value.isPlaying ? 'i-heroicons-pause-solid' : 'i-heroicons-play-solid'
)

const playButtonLabel = computed(() =>
  droneState.value.isPlaying ? 'Pause Drone' : 'Start Drone'
)
</script>

<template>
  <UCard>
    <template #header>
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold">Drone Generator</h3>
        <div class="flex items-center gap-2">
          <div
            class="w-3 h-3 rounded-full transition-all duration-300"
            :class="droneState.isPlaying ? 'bg-green-500 animate-pulse' : 'bg-gray-300'"
          />
          <span class="text-sm text-gray-600">
            {{ droneState.isPlaying ? 'Active' : 'Inactive' }}
          </span>
        </div>
      </div>
    </template>

    <div class="space-y-4">
      <!-- Current Tone Display -->
      <div class="text-center py-4 bg-gray-50 rounded-lg">
        <div class="text-sm text-gray-600 mb-1">Current Tone</div>
        <div class="text-3xl font-bold">{{ droneState.currentTone }}</div>
        <div class="text-sm text-gray-500 mt-1">Octave {{ droneState.octave }}</div>
      </div>

      <!-- Volume Control -->
      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="text-sm font-medium">Drone Volume</label>
          <span class="text-sm">{{ volumeModel }}%</span>
        </div>
        <USlider
          v-model="volumeModel"
          :min="0"
          :max="100"
          :step="5"
        />
      </div>

      <!-- Waveform Selection -->
      <div>
        <label class="text-sm font-medium block mb-2">Waveform</label>
        <UButtonGroup class="w-full">
          <UButton
            v-for="option in waveformOptions"
            :key="option.value"
            :label="option.label"
            :variant="droneState.waveform === option.value ? 'solid' : 'outline'"
            size="xs"
            @click="setWaveform(option.value)"
          />
        </UButtonGroup>
      </div>

      <!-- Octave Selection -->
      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="text-sm font-medium">Octave</label>
          <span class="text-sm font-bold">{{ octaveModel }}</span>
        </div>
        <USlider
          v-model="octaveModel"
          :min="1"
          :max="7"
          :step="1"
        />
        <div class="flex justify-between text-xs text-gray-500 mt-1">
          <span>1</span>
          <span>4</span>
          <span>7</span>
        </div>
      </div>

      <!-- Additional Tones -->
      <div>
        <label class="text-sm font-medium block mb-2">Additional Tones</label>
        <div class="space-y-2">
          <UCheckbox
            v-model="droneState.additionalTones.octaveAbove"
            label="Add Octave Above"
            @change="toggleAdditionalTone('octaveAbove')"
          />
          <UCheckbox
            v-model="droneState.additionalTones.fifthAbove"
            label="Add Fifth Above"
            @change="toggleAdditionalTone('fifthAbove')"
          />
          <UCheckbox
            v-model="droneState.additionalTones.octaveBelow"
            label="Add Octave Below"
            @change="toggleAdditionalTone('octaveBelow')"
          />
        </div>
      </div>

      <!-- Control Button -->
      <UButton
        :icon="playButtonIcon"
        :label="playButtonLabel"
        :color="droneState.isPlaying ? 'yellow' : 'primary'"
        block
        size="lg"
        @click="toggle"
      />
    </div>
  </UCard>
</template>