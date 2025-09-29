<script setup lang="ts">
import type { ProgressionMode } from '~/types/metronome'
import { DURATION_OPTIONS, BEATS_PER_TONE_OPTIONS } from '~/types/metronome'
import { formatTime } from '~/utils/music-theory'

const {
  state: progressionState,
  startProgression,
  stopProgression,
  resetProgression,
  setProgressionMode,
  setDuration,
  setBeatsPerTone,
  getCurrentTone,
  getNextTone,
  getTimeRemaining,
  getBeatsRemaining,
  progressToNextTone,
  isRunning,
  isDroneControlled
} = useToneProgression()

const progressionModeOptions = [
  { value: 'time' as ProgressionMode, label: 'Time-based' },
  { value: 'beats' as ProgressionMode, label: 'Beat-based' }
]

const durationModel = computed({
  get: () => progressionState.value.durationMinutes,
  set: (value: number) => setDuration(value)
})

const beatsModel = computed({
  get: () => progressionState.value.beatsPerTone,
  set: (value: number) => setBeatsPerTone(value)
})

const handleStart = async () => {
  await startProgression()
}

const handleStop = async () => {
  await stopProgression()
}

const handleReset = async () => {
  await resetProgression()
}

// Update time remaining display
const timeRemaining = ref(0)
const beatsRemaining = ref(0)

const updateProgress = () => {
  if (progressionState.value.mode === 'time') {
    timeRemaining.value = getTimeRemaining()
  } else {
    beatsRemaining.value = getBeatsRemaining()
  }
}

// Update progress every second for time mode
let progressInterval: NodeJS.Timeout | null = null

watch(isRunning, (active) => {
  if (active && progressionState.value.mode === 'time') {
    progressInterval = setInterval(updateProgress, 1000)
  } else if (progressInterval) {
    clearInterval(progressInterval)
    progressInterval = null
  }
})

// Update progress on beat for beat mode
watch(() => progressionState.value.elapsedBeats, updateProgress)

onBeforeUnmount(() => {
  if (progressInterval) {
    clearInterval(progressInterval)
    progressInterval = null
  }
})

const progressPercentage = computed(() => {
  if (!isRunning.value) return 0

  if (progressionState.value.mode === 'time') {
    const total = progressionState.value.durationMinutes * 60
    const elapsed = total - timeRemaining.value
    return Math.min(100, (elapsed / total) * 100)
  } else {
    const total = progressionState.value.beatsPerTone
    const elapsed = progressionState.value.elapsedBeats
    return Math.min(100, (elapsed / total) * 100)
  }
})
</script>

<template>
  <UCard>
    <template #header>
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold">Progression Control</h3>
        <div class="flex items-center gap-2">
          <div
            class="w-3 h-3 rounded-full transition-all duration-300"
            :class="isDroneControlled ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'"
          />
          <span class="text-sm text-gray-600">
            {{ isDroneControlled ? 'Drone Active' : 'Drone Inactive' }}
          </span>
        </div>
      </div>
    </template>

    <div class="space-y-4">
      <!-- Progression Mode Selection -->
      <div>
        <label class="text-sm font-medium block mb-2">Progression Mode</label>
        <UButtonGroup class="w-full">
          <UButton
            v-for="option in progressionModeOptions"
            :key="option.value"
            :label="option.label"
            :variant="progressionState.mode === option.value ? 'solid' : 'outline'"
            size="xs"
            @click="setProgressionMode(option.value)"
          />
        </UButtonGroup>
      </div>

      <!-- Time-based Settings -->
      <div v-if="progressionState.mode === 'time'">
        <label class="text-sm font-medium block mb-2">Duration per Tone</label>
        <UButtonGroup class="w-full">
          <UButton
            v-for="duration in DURATION_OPTIONS"
            :key="duration"
            :label="`${duration} min`"
            :variant="durationModel === duration ? 'solid' : 'outline'"
            size="xs"
            @click="durationModel = duration"
          />
        </UButtonGroup>
      </div>

      <!-- Beat-based Settings -->
      <div v-if="progressionState.mode === 'beats'">
        <label class="text-sm font-medium block mb-2">Beats per Tone</label>
        <UButtonGroup class="w-full flex-wrap">
          <UButton
            v-for="beats in BEATS_PER_TONE_OPTIONS"
            :key="beats"
            :label="`${beats}`"
            :variant="beatsModel === beats ? 'solid' : 'outline'"
            size="xs"
            @click="beatsModel = beats"
          />
        </UButtonGroup>
      </div>

      <!-- Current/Next Tone Display -->
      <div class="bg-gray-50 rounded-lg p-4">
        <div class="grid grid-cols-2 gap-4">
          <div class="text-center">
            <div class="text-xs text-gray-600 mb-1">Current Tone</div>
            <div class="text-2xl font-bold">{{ getCurrentTone() }}</div>
          </div>
          <div class="text-center">
            <div class="text-xs text-gray-600 mb-1">Next Tone</div>
            <div class="text-2xl font-bold text-gray-400">
              {{ getNextTone() || '-' }}
            </div>
          </div>
        </div>

        <!-- Progress Bar -->
        <div class="mt-4">
          <div class="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              class="h-full bg-primary-500 transition-all duration-1000"
              :style="{ width: `${progressPercentage}%` }"
            />
          </div>
        </div>

        <!-- Progress Info -->
        <div class="mt-2 text-center">
          <div v-if="progressionState.mode === 'time'" class="text-sm text-gray-600">
            Time remaining: {{ formatTime(timeRemaining) }}
          </div>
          <div v-else class="text-sm text-gray-600">
            Beats: {{ progressionState.elapsedBeats }} / {{ progressionState.beatsPerTone }}
          </div>
        </div>
      </div>

      <!-- Control Buttons -->
      <div class="grid grid-cols-3 gap-2">
        <UButton
          :icon="isRunning ? 'i-heroicons-pause-solid' : 'i-heroicons-play-solid'"
          :label="isRunning ? 'Pause' : 'Start'"
          :color="isRunning ? 'yellow' : 'primary'"
          block
          @click="isRunning ? handleStop() : handleStart()"
        />
        <UButton
          icon="i-heroicons-arrow-path"
          label="Reset"
          color="gray"
          variant="outline"
          block
          @click="handleReset"
        />
        <UButton
          icon="i-heroicons-forward"
          label="Next"
          color="gray"
          variant="outline"
          block
          :disabled="!isRunning"
          @click="() => progressToNextTone()"
        />
      </div>

      <!-- Sequence Info -->
      <div class="text-xs text-gray-500 text-center">
        {{ progressionState.selectedTones.length }} tones in sequence
        <span v-if="progressionState.shouldLoop">• Looping</span>
        <span v-else>• Stop after sequence</span>
      </div>
    </div>
  </UCard>
</template>