<script setup lang="ts">
import MetronomeControls from '~/components/practice/MetronomeControls.vue'
import DroneControls from '~/components/practice/DroneControls.vue'
import ToneSelector from '~/components/practice/ToneSelector.vue'
import ProgressionDisplay from '~/components/practice/ProgressionDisplay.vue'
import AudioSettings from '~/components/practice/AudioSettings.vue'

// Page meta
definePageMeta({
  title: 'Drone Metronome - Progressive Practice Tool'
})

// Initialize audio context on user interaction
const { initializeAudioContext, isAudioContextInitialized } = useAudioContext()

const isInitialized = ref(false)
const showMobileWarning = ref(false)

// Check for mobile device
const isMobile = process.client && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)

const initializeAudio = async () => {
  try {
    await initializeAudioContext()
    isInitialized.value = true

    if (isMobile) {
      showMobileWarning.value = true
      setTimeout(() => {
        showMobileWarning.value = false
      }, 5000)
    }
  } catch (error) {
    console.error('Failed to initialize audio context:', error)
  }
}

// Initialize composables
const { state: metronomeState, setBpm, setVolume: setMetronomeVolume, setClickSound, setBeatsPerMeasure, stop: stopMetronome, toggle: toggleMetronome } = useMetronome()
const { state: droneState, setVolume: setDroneVolume, setWaveform, setOctave, stop: stopDrone, toggle: toggleDrone } = useDrone()
const { state: progressionState, setProgressionMode, setDuration, setBeatsPerTone, stopProgression, isRunning: isProgressionRunning } = useToneProgression()

// Global stop all functionality
const isAnyRunning = computed(() => {
  return metronomeState.value.isPlaying || droneState.value.isPlaying || isProgressionRunning.value
})

const stopAll = async () => {
  // Stop all systems
  await stopProgression(true) // Stop progression and also stop the drone
  stopMetronome()
  // Progression stop with `true` parameter already stops the drone, but ensure it's stopped
  if (droneState.value.isPlaying) {
    stopDrone()
  }
}

// Save/load user preferences
const savePreferences = () => {
  if (!process.client) return

  const preferences = {
    metronome: {
      bpm: metronomeState.value.bpm,
      volume: metronomeState.value.volume,
      clickSound: metronomeState.value.clickSound,
      beatsPerMeasure: metronomeState.value.beatsPerMeasure
    },
    drone: {
      volume: droneState.value.volume,
      waveform: droneState.value.waveform,
      octave: droneState.value.octave
    },
    progression: {
      mode: progressionState.value.mode,
      durationMinutes: progressionState.value.durationMinutes,
      beatsPerTone: progressionState.value.beatsPerTone,
      shouldLoop: progressionState.value.shouldLoop
    }
  }

  localStorage.setItem('droneMetronomePreferences', JSON.stringify(preferences))
}

const loadPreferences = () => {
  if (!process.client) return

  const saved = localStorage.getItem('droneMetronomePreferences')
  if (!saved) return

  try {
    const preferences = JSON.parse(saved)

    // Apply saved preferences
    if (preferences.metronome) {
      setBpm(preferences.metronome.bpm)
      setMetronomeVolume(preferences.metronome.volume)
      setClickSound(preferences.metronome.clickSound)
      setBeatsPerMeasure(preferences.metronome.beatsPerMeasure)
    }

    if (preferences.drone) {
      setDroneVolume(preferences.drone.volume)
      setWaveform(preferences.drone.waveform)
      setOctave(preferences.drone.octave)
    }

    if (preferences.progression) {
      setProgressionMode(preferences.progression.mode)
      setDuration(preferences.progression.durationMinutes)
      setBeatsPerTone(preferences.progression.beatsPerTone)
    }
  } catch (error) {
    console.error('Failed to load preferences:', error)
  }
}

// Load preferences on mount
onMounted(() => {
  loadPreferences()
})

// Save preferences on unmount
onUnmounted(() => {
  savePreferences()

  // Stop all audio
  stopMetronome()
  stopDrone()
  stopProgression()
})

// Keyboard shortcuts
const handleKeydown = (event: KeyboardEvent) => {
  if (!isInitialized.value) return

  switch (event.code) {
    case 'Space':
      event.preventDefault()
      toggleMetronome()
      break
    case 'KeyD':
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault()
        toggleDrone()
      }
      break
    case 'Escape':
      event.preventDefault()
      stopAll()
      break
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Initialize Audio Context -->
      <div v-if="!isInitialized" class="mb-8">
        <UCard>
          <div class="text-center py-8">
            <UIcon name="i-heroicons-musical-note" class="w-16 h-16 mx-auto mb-4 text-primary-500" />
            <h2 class="text-xl font-semibold mb-2">Drone Metronome Practice Tool</h2>
            <p class="text-gray-600 mb-6">
              Progressive practice with cycling drone tones and precise metronome timing
            </p>
            <UButton
              icon="i-heroicons-play-solid"
              label="Initialize Audio"
              size="lg"
              @click="initializeAudio"
            />
            <p class="text-xs text-gray-500 mt-4">
              Click to enable audio (required by browser security policies)
            </p>
          </div>
        </UCard>
      </div>

      <!-- Mobile Warning -->
      <UAlert
        v-if="showMobileWarning"
        icon="i-heroicons-device-phone-mobile"
        title="Mobile Device Detected"
        description="For best performance, use headphones and ensure your device is not in silent mode"
        color="yellow"
        class="mb-4"
      />

      <!-- Main Interface -->
      <div v-if="isInitialized" class="space-y-6">
        <!-- Global Controls -->
        <div class="flex justify-center items-center gap-4">
          <UButton
            icon="i-heroicons-stop-solid"
            label="Stop All"
            :color="isAnyRunning ? 'red' : 'gray'"
            size="lg"
            class="font-semibold shadow-lg"
            :disabled="!isAnyRunning"
            @click="stopAll"
          />
          <!-- Debug info -->
          <div class="text-xs text-gray-500">
            Debug: M:{{ metronomeState.isPlaying }} D:{{ droneState.isPlaying }} P:{{ isProgressionRunning }} | Any:{{ isAnyRunning }}
          </div>
        </div>

        <!-- Top Row: Metronome and Drone -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MetronomeControls />
          <DroneControls />
        </div>

        <!-- Middle Row: Tone Selection and Progression -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ToneSelector />
          <ProgressionDisplay />
        </div>

        <!-- Bottom Row: Audio Settings -->
        <AudioSettings />

        <!-- Help Section -->
        <UCard>
          <template #header>
            <h3 class="text-lg font-semibold">Quick Help</h3>
          </template>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 class="font-semibold mb-2">Keyboard Shortcuts</h4>
              <ul class="space-y-1 text-gray-600">
                <li><kbd class="px-2 py-1 bg-gray-100 rounded">Space</kbd> - Toggle metronome</li>
                <li><kbd class="px-2 py-1 bg-gray-100 rounded">Ctrl+D</kbd> - Toggle drone</li>
                <li><kbd class="px-2 py-1 bg-gray-100 rounded">Escape</kbd> - Stop all (global)</li>
                <li><kbd class="px-2 py-1 bg-gray-100 rounded">Tap</kbd> - Tap tempo (click button)</li>
              </ul>
            </div>
            <div>
              <h4 class="font-semibold mb-2">Practice Tips</h4>
              <ul class="space-y-1 text-gray-600">
                <li>• Start with longer durations per tone</li>
                <li>• Use time-based mode for meditation practice</li>
                <li>• Use beat-based for rhythmic exercises</li>
                <li>• Experiment with different waveforms for variety</li>
              </ul>
            </div>
          </div>

          <div class="mt-4 pt-4 border-t">
            <div class="flex items-center justify-between text-xs text-gray-500">
              <span>Settings are automatically saved</span>
              <UButton
                label="Reset All"
                size="xs"
                variant="ghost"
                color="gray"
                @click="() => {
                  if (process.client) {
                    localStorage.removeItem('droneMetronomePreferences')
                    window.location.reload()
                  }
                }"
              />
            </div>
          </div>
        </UCard>
      </div>
    </main>
  </div>
</template>