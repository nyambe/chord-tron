<script setup lang="ts">
import type { ClickSoundType } from '~/types/metronome'

const {
  state: metronomeState,
  setVolume: setMetronomeVolume,
  setClickSound,
  setBeatsPerMeasure
} = useMetronome()

const {
  state: droneState,
  setVolume: setDroneVolume
} = useDrone()

const metronomeVolumeModel = computed({
  get: () => Math.round(metronomeState.value.volume * 100),
  set: (value: number) => setMetronomeVolume(value / 100)
})

const droneVolumeModel = computed({
  get: () => Math.round(droneState.value.volume * 100),
  set: (value: number) => setDroneVolume(value / 100)
})

const clickSoundOptions = [
  { value: 'click' as ClickSoundType, label: 'Click' },
  { value: 'woodblock' as ClickSoundType, label: 'Woodblock' },
  { value: 'cowbell' as ClickSoundType, label: 'Cowbell' },
  { value: 'tick' as ClickSoundType, label: 'Tick' }
]

const beatsPerMeasureModel = computed({
  get: () => metronomeState.value.beatsPerMeasure,
  set: (value: number) => setBeatsPerMeasure(value)
})

const timeSignatureOptions = [
  { value: 3, label: '3/4' },
  { value: 4, label: '4/4' },
  { value: 5, label: '5/4' },
  { value: 6, label: '6/8' },
  { value: 7, label: '7/8' }
]

// Master volume (affects both metronome and drone)
const masterVolume = ref(70)

watch(masterVolume, (value) => {
  const scaleFactor = value / 100
  setMetronomeVolume(metronomeState.value.volume * scaleFactor)
  setDroneVolume(droneState.value.volume * scaleFactor)
})

// Preset volume configurations
const applyVolumePreset = (preset: 'practice' | 'performance' | 'quiet') => {
  switch (preset) {
    case 'practice':
      metronomeVolumeModel.value = 70
      droneVolumeModel.value = 50
      break
    case 'performance':
      metronomeVolumeModel.value = 40
      droneVolumeModel.value = 80
      break
    case 'quiet':
      metronomeVolumeModel.value = 30
      droneVolumeModel.value = 30
      break
  }
}
</script>

<template>
  <UCard>
    <template #header>
      <h3 class="text-lg font-semibold">Audio Settings</h3>
    </template>

    <div class="space-y-4">
      <!-- Master Volume -->
      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="text-sm font-medium">Master Volume</label>
          <span class="text-sm">{{ masterVolume }}%</span>
        </div>
        <USlider
          v-model="masterVolume"
          :min="0"
          :max="100"
          :step="5"
        />
      </div>

      <USeparator />

      <!-- Metronome Settings -->
      <div>
        <h4 class="text-sm font-semibold mb-3">Metronome</h4>

        <!-- Metronome Volume -->
        <div class="mb-3">
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-medium">Volume</label>
            <span class="text-xs">{{ metronomeVolumeModel }}%</span>
          </div>
          <USlider
            v-model="metronomeVolumeModel"
            :min="0"
            :max="100"
            :step="5"
            size="xs"
          />
        </div>

        <!-- Click Sound -->
        <div class="mb-3">
          <label class="text-xs font-medium block mb-2">Click Sound</label>
          <USelectMenu
            v-model="metronomeState.clickSound"
            :options="clickSoundOptions"
            value-attribute="value"
            option-attribute="label"
            size="xs"
          />
        </div>

        <!-- Time Signature -->
        <div>
          <label class="text-xs font-medium block mb-2">Time Signature</label>
          <UButtonGroup class="w-full">
            <UButton
              v-for="option in timeSignatureOptions"
              :key="option.value"
              :label="option.label"
              :variant="beatsPerMeasureModel === option.value ? 'solid' : 'outline'"
              size="xs"
              @click="beatsPerMeasureModel = option.value"
            />
          </UButtonGroup>
        </div>
      </div>

      <USeparator />

      <!-- Drone Settings -->
      <div>
        <h4 class="text-sm font-semibold mb-3">Drone</h4>

        <!-- Drone Volume -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-medium">Volume</label>
            <span class="text-xs">{{ droneVolumeModel }}%</span>
          </div>
          <USlider
            v-model="droneVolumeModel"
            :min="0"
            :max="100"
            :step="5"
            size="xs"
          />
        </div>
      </div>

      <USeparator />

      <!-- Volume Presets -->
      <div>
        <label class="text-sm font-medium block mb-2">Quick Presets</label>
        <div class="grid grid-cols-3 gap-1">
          <UButton
            label="Practice"
            size="xs"
            variant="outline"
            @click="applyVolumePreset('practice')"
          />
          <UButton
            label="Performance"
            size="xs"
            variant="outline"
            @click="applyVolumePreset('performance')"
          />
          <UButton
            label="Quiet"
            size="xs"
            variant="outline"
            @click="applyVolumePreset('quiet')"
          />
        </div>
      </div>

      <!-- Audio Status -->
      <div class="text-xs text-gray-500 space-y-1">
        <div class="flex items-center gap-1">
          <div
            class="w-2 h-2 rounded-full"
            :class="metronomeState.isPlaying ? 'bg-green-500' : 'bg-gray-300'"
          />
          <span>Metronome: {{ metronomeState.isPlaying ? 'Active' : 'Inactive' }}</span>
        </div>
        <div class="flex items-center gap-1">
          <div
            class="w-2 h-2 rounded-full"
            :class="droneState.isPlaying ? 'bg-green-500' : 'bg-gray-300'"
          />
          <span>Drone: {{ droneState.isPlaying ? 'Active' : 'Inactive' }}</span>
        </div>
      </div>
    </div>
  </UCard>
</template>