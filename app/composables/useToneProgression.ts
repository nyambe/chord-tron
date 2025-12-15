/**
 * Composable for managing tone progression
 * Handles time-based and beat-based progression through selected tones
 */

import type { ProgressionState, ProgressionMode, ToneSelectionMode } from '~/types/metronome'
import { CIRCLE_OF_FIFTHS, CIRCLE_OF_FOURTHS } from '~/types/metronome'

export const useToneProgression = () => {
  const { changeTone: setDroneTone, start: startDrone, stop: stopDrone, isPlaying: isDroneRunning } = useDrone()
  const { onBeat, offBeat, start: startMetronome, stop: stopMetronome, isPlaying: isMetronomeRunning } = useMetronome()

  // State management
  const state = useState<ProgressionState>('progressionState', () => ({
    mode: 'time' as ProgressionMode,
    toneSelectionMode: 'manual' as ToneSelectionMode,
    selectedTones: ['C', 'G', 'D', 'A'], // Default to first few notes of circle
    currentToneIndex: 0,
    durationMinutes: 2,
    beatsPerTone: 16,
    shouldLoop: true,
    startTime: null,
    elapsedBeats: 0
  }))

  // Track progression running state
  const isProgressionRunning = ref(false)

  // Timers and intervals
  let progressionTimer: NodeJS.Timeout | null = null
  let beatHandler: ((beat: number, time: number) => void) | null = null

  // Get the current tone
  const getCurrentTone = (): string => {
    if (state.value.selectedTones.length === 0) return 'C'
    return state.value.selectedTones[state.value.currentToneIndex]
  }

  // Get the next tone
  const getNextTone = (): string | null => {
    if (state.value.selectedTones.length === 0) return null

    const nextIndex = (state.value.currentToneIndex + 1) % state.value.selectedTones.length
    return state.value.selectedTones[nextIndex]
  }

  // Progress to the next tone
  const progressToNextTone = async () => {
    if (state.value.selectedTones.length === 0) return

    const nextIndex = state.value.currentToneIndex + 1

    if (nextIndex >= state.value.selectedTones.length) {
      if (state.value.shouldLoop) {
        state.value.currentToneIndex = 0
      } else {
        // Stop progression at the end
        await stopProgression()
        return
      }
    } else {
      state.value.currentToneIndex = nextIndex
    }

    // Change the drone tone - ensure drone is running
    const newTone = getCurrentTone()
    if (!isDroneRunning.value) {
      await startDrone()
    }
    await setDroneTone(newTone)

    // Reset timing for the new tone
    if (state.value.mode === 'time') {
      state.value.startTime = Date.now() // Reset start time for this tone
    } else if (state.value.mode === 'beats') {
      state.value.elapsedBeats = 0
    }
  }

  // Schedule the next time-based progression
  const scheduleNextTimeProgression = () => {
    if (progressionTimer) {
      clearTimeout(progressionTimer)
    }

    const durationMs = state.value.durationMinutes * 60 * 1000
    progressionTimer = setTimeout(async () => {
      await progressToNextTone()
    }, durationMs)
  }

  // Handle beat-based progression
  const handleBeat = async (beat: number, time: number) => {
    state.value.elapsedBeats++

    if (state.value.mode === 'beats') {
      // For beat-based mode: change tone when reaching beats per tone
      if (state.value.elapsedBeats >= state.value.beatsPerTone) {
        await progressToNextTone()
      }
    } else if (state.value.mode === 'time') {
      // For time-based mode: check if enough time has elapsed on beat boundaries
      // This ensures tone changes happen on beat boundaries for seamless transitions
      if (state.value.startTime) {
        const elapsed = Date.now() - state.value.startTime
        const durationMs = state.value.durationMinutes * 60 * 1000
        if (elapsed >= durationMs) {
          await progressToNextTone()
        }
      }
    }
  }

  // Start progression
  const startProgression = async () => {
    state.value.currentToneIndex = 0
    state.value.startTime = Date.now()
    state.value.elapsedBeats = 0
    isProgressionRunning.value = true

    // Always start metronome for beat counting (whether audible or not)
    if (!isMetronomeRunning.value) {
      await startMetronome()
    }

    // Set initial tone and start drone if not already running
    const initialTone = getCurrentTone()
    if (!isDroneRunning.value) {
      await startDrone()
    }
    await setDroneTone(initialTone)

    // Always register beat handler for both time-based and beat-based modes
    beatHandler = handleBeat
    onBeat(beatHandler)
  }

  // Stop progression
  const stopProgression = async (stopDroneAlso: boolean = false) => {
    isProgressionRunning.value = false

    if (progressionTimer) {
      clearTimeout(progressionTimer)
      progressionTimer = null
    }

    if (beatHandler) {
      offBeat(beatHandler)
      beatHandler = null
    }

    state.value.startTime = null
    state.value.elapsedBeats = 0

    // Optionally stop the drone
    if (stopDroneAlso && isDroneRunning.value) {
      await stopDrone()
    }
  }

  // Reset progression
  const resetProgression = async () => {
    await stopProgression()
    state.value.currentToneIndex = 0
  }

  // Set progression mode
  const setProgressionMode = async (mode: ProgressionMode) => {
    const wasRunning = isProgressionRunning.value
    await stopProgression()
    state.value.mode = mode
    if (wasRunning) {
      await startProgression()
    }
  }

  // Set tone selection mode
  const setToneSelectionMode = (mode: ToneSelectionMode) => {
    state.value.toneSelectionMode = mode

    if (mode === 'circleOfFifths') {
      state.value.selectedTones = [...CIRCLE_OF_FIFTHS]
    }
  }

  // Add a tone to the sequence
  const addTone = (tone: string) => {
    if (!state.value.selectedTones.includes(tone)) {
      state.value.selectedTones.push(tone)
    }
  }

  // Remove a tone from the sequence
  const removeTone = (index: number) => {
    if (index >= 0 && index < state.value.selectedTones.length) {
      state.value.selectedTones.splice(index, 1)

      // Adjust current index if needed
      if (state.value.currentToneIndex >= state.value.selectedTones.length) {
        state.value.currentToneIndex = Math.max(0, state.value.selectedTones.length - 1)
      }
    }
  }

  // Move a tone in the sequence
  const moveTone = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex >= 0 &&
      fromIndex < state.value.selectedTones.length &&
      toIndex >= 0 &&
      toIndex < state.value.selectedTones.length
    ) {
      const [tone] = state.value.selectedTones.splice(fromIndex, 1)
      state.value.selectedTones.splice(toIndex, 0, tone)

      // Adjust current index if it was moved
      if (state.value.currentToneIndex === fromIndex) {
        state.value.currentToneIndex = toIndex
      } else if (
        fromIndex < state.value.currentToneIndex &&
        toIndex >= state.value.currentToneIndex
      ) {
        state.value.currentToneIndex--
      } else if (
        fromIndex > state.value.currentToneIndex &&
        toIndex <= state.value.currentToneIndex
      ) {
        state.value.currentToneIndex++
      }
    }
  }

  // Set the tone sequence
  const setToneSequence = (tones: string[]) => {
    state.value.selectedTones = [...tones]
    state.value.currentToneIndex = 0
  }

  // Set duration for time-based mode
  const setDuration = (minutes: number) => {
    state.value.durationMinutes = Math.max(0.5, Math.min(60, minutes))

    // Restart timer if running
    if (progressionTimer) {
      scheduleNextTimeProgression()
    }
  }

  // Set beats per tone for beat-based mode
  const setBeatsPerTone = (beats: number) => {
    state.value.beatsPerTone = Math.max(1, Math.min(256, beats))
  }

  // Toggle loop mode
  const toggleLoop = () => {
    state.value.shouldLoop = !state.value.shouldLoop
  }

  // Get time remaining for current tone (time-based mode)
  const getTimeRemaining = (): number => {
    if (state.value.mode !== 'time' || !state.value.startTime || !isProgressionRunning.value) return 0

    const elapsed = Date.now() - state.value.startTime
    const durationMs = state.value.durationMinutes * 60 * 1000
    const remaining = durationMs - elapsed

    return Math.max(0, Math.floor(remaining / 1000))
  }

  // Get beats remaining for current tone (beat-based mode)
  const getBeatsRemaining = (): number => {
    if (state.value.mode !== 'beats') return 0
    return Math.max(0, state.value.beatsPerTone - state.value.elapsedBeats)
  }

  // Apply a preset
  const applyPreset = (tones: string[]) => {
    setToneSequence(tones)
  }

  // Navigate circle of fifths
  const navigateCircle = async (direction: 'forward' | 'backward' = 'forward') => {
    const circle = state.value.toneSelectionMode === 'circleOfFifths'
      ? CIRCLE_OF_FIFTHS
      : state.value.selectedTones

    if (circle.length === 0) return

    if (direction === 'forward') {
      state.value.currentToneIndex = (state.value.currentToneIndex + 1) % circle.length
    } else {
      state.value.currentToneIndex =
        (state.value.currentToneIndex - 1 + circle.length) % circle.length
    }

    const newTone = circle[state.value.currentToneIndex]
    if (!isDroneRunning.value) {
      await startDrone()
    }
    await setDroneTone(newTone)
  }

  // Cleanup on unmount (only if in component context)
  if (process.client && getCurrentInstance()) {
    onUnmounted(() => {
      stopProgression()
    })
  }

  return {
    // State
    state: readonly(state),

    // Controls
    startProgression,
    stopProgression,
    resetProgression,

    // Tone management
    addTone,
    removeTone,
    moveTone,
    setToneSequence,
    applyPreset,

    // Settings
    setProgressionMode,
    setToneSelectionMode,
    setDuration,
    setBeatsPerTone,
    toggleLoop,

    // Navigation
    progressToNextTone,
    navigateCircle,

    // Utilities
    getCurrentTone,
    getNextTone,
    getTimeRemaining,
    getBeatsRemaining,

    // Computed values
    currentTone: computed(() => getCurrentTone()),
    nextTone: computed(() => getNextTone()),
    isLooping: computed(() => state.value.shouldLoop),
    progressionMode: computed(() => state.value.mode),
    isDroneControlled: computed(() => isDroneRunning.value),

    // Additional computed states
    isRunning: computed(() => isProgressionRunning.value)
  }
}