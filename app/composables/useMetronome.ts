/**
 * Composable for metronome functionality using Web Audio API
 * Implements precise timing with lookahead scheduling
 */

import type { MetronomeState, ClickSoundType } from '~/types/metronome'
import { BPM_MIN, BPM_MAX, BPM_DEFAULT } from '~/types/metronome'

export const useMetronome = () => {
  const { getAudioContext, scheduleClick, getCurrentTime } = useAudioContext()

  // State management
  const state = useState<MetronomeState>('metronomeState', () => ({
    bpm: BPM_DEFAULT,
    isPlaying: false,
    currentBeat: 0,
    beatsPerMeasure: 4,
    clickSound: 'click' as ClickSoundType,
    volume: 0.7,
    audible: true // Metronome is audible by default
  }))

  // Scheduling variables
  const nextNoteTime = ref(0.0)
  const scheduleAheadTime = 0.1 // How far ahead to schedule audio (sec)
  const lookahead = 25.0 // How frequently to call scheduling function (ms)
  let timerID: NodeJS.Timeout | null = null
  const beatCallbacks = ref<Array<(beat: number, time: number) => void>>([])

  // Click sound frequencies for different sounds
  const clickSoundFrequencies: Record<ClickSoundType, { high: number, low: number }> = {
    click: { high: 1000, low: 800 },
    woodblock: { high: 1500, low: 1200 },
    cowbell: { high: 800, low: 600 },
    tick: { high: 2000, low: 1800 }
  }

  // Calculate the time for the next beat
  const getSecondsBetweenBeats = (): number => {
    return 60.0 / state.value.bpm
  }

  // Schedule a single note
  const scheduleNote = (beatNumber: number, time: number) => {
    const audioContext = getAudioContext()
    if (!audioContext) return

    // Only schedule audio clicks if metronome is audible
    if (state.value.audible) {
      // Determine if this is a downbeat
      const isDownbeat = beatNumber % state.value.beatsPerMeasure === 0
      const frequencies = clickSoundFrequencies[state.value.clickSound]
      const frequency = isDownbeat ? frequencies.high : frequencies.low
      const volume = isDownbeat ? state.value.volume : state.value.volume * 0.7

      // Schedule the click
      scheduleClick(time, frequency, 0.05, volume)
    }

    // Always notify registered callbacks (for beat counting)
    beatCallbacks.value.forEach(callback => {
      callback(beatNumber, time)
    })
  }

  // Advance to the next beat
  const nextNote = () => {
    const secondsPerBeat = getSecondsBetweenBeats()
    nextNoteTime.value += secondsPerBeat

    state.value.currentBeat = (state.value.currentBeat + 1) % state.value.beatsPerMeasure
  }

  // Main scheduler function
  const scheduler = () => {
    const audioContext = getAudioContext()
    if (!audioContext) return

    // Schedule all notes that fall within the lookahead window
    while (nextNoteTime.value < audioContext.currentTime + scheduleAheadTime) {
      scheduleNote(state.value.currentBeat, nextNoteTime.value)
      nextNote()
    }
  }

  // Start the metronome
  const start = async () => {
    const audioContext = getAudioContext()
    if (!audioContext) {
      console.error('Audio context not initialized')
      return
    }

    if (state.value.isPlaying) return

    state.value.isPlaying = true
    state.value.currentBeat = 0
    nextNoteTime.value = audioContext.currentTime + 0.05

    // Start the scheduling loop
    timerID = setInterval(() => scheduler(), lookahead)
  }

  // Stop the metronome
  const stop = () => {
    state.value.isPlaying = false

    if (timerID) {
      clearInterval(timerID)
      timerID = null
    }
  }

  // Toggle play/pause
  const toggle = async () => {
    if (state.value.isPlaying) {
      stop()
    } else {
      await start()
    }
  }

  // Set BPM with validation
  const setBpm = (bpm: number) => {
    const validBpm = Math.max(BPM_MIN, Math.min(BPM_MAX, bpm))
    state.value.bpm = validBpm
  }

  // Set volume
  const setVolume = (volume: number) => {
    state.value.volume = Math.max(0, Math.min(1, volume))
  }

  // Set beats per measure
  const setBeatsPerMeasure = (beats: number) => {
    state.value.beatsPerMeasure = Math.max(1, Math.min(16, beats))
  }

  // Set click sound type
  const setClickSound = (sound: ClickSoundType) => {
    state.value.clickSound = sound
  }

  // Toggle audible metronome
  const toggleAudible = () => {
    state.value.audible = !state.value.audible
  }

  // Set audible state
  const setAudible = (audible: boolean) => {
    state.value.audible = audible
  }

  // Register a callback to be called on each beat
  const onBeat = (callback: (beat: number, time: number) => void) => {
    beatCallbacks.value.push(callback)
  }

  // Remove a beat callback
  const offBeat = (callback: (beat: number, time: number) => void) => {
    const index = beatCallbacks.value.indexOf(callback)
    if (index !== -1) {
      beatCallbacks.value.splice(index, 1)
    }
  }

  // Get current beat count
  const getCurrentBeat = (): number => {
    return state.value.currentBeat
  }

  // Reset the metronome
  const reset = () => {
    stop()
    state.value.currentBeat = 0
  }

  // Tap tempo functionality
  const tapTimes = ref<number[]>([])

  const tapTempo = () => {
    const now = Date.now()
    tapTimes.value.push(now)

    // Keep only the last 8 taps
    if (tapTimes.value.length > 8) {
      tapTimes.value.shift()
    }

    // Calculate BPM from tap intervals
    if (tapTimes.value.length > 1) {
      const intervals: number[] = []
      for (let i = 1; i < tapTimes.value.length; i++) {
        intervals.push(tapTimes.value[i] - tapTimes.value[i - 1])
      }

      const averageInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length
      const bpm = Math.round(60000 / averageInterval)
      setBpm(bpm)
    }

    // Clear old taps after 3 seconds
    setTimeout(() => {
      const index = tapTimes.value.indexOf(now)
      if (index !== -1 && Date.now() - now > 3000) {
        tapTimes.value = tapTimes.value.filter(t => Date.now() - t < 3000)
      }
    }, 3000)
  }

  // Cleanup on unmount (only if in component context)
  if (process.client && getCurrentInstance()) {
    onUnmounted(() => {
      stop()
      beatCallbacks.value = []
    })
  }

  return {
    // State
    state: readonly(state),

    // Controls
    start,
    stop,
    toggle,
    reset,

    // Setters
    setBpm,
    setVolume,
    setBeatsPerMeasure,
    setClickSound,
    toggleAudible,
    setAudible,

    // Events
    onBeat,
    offBeat,

    // Utilities
    getCurrentBeat,
    tapTempo,

    // Computed values
    isPlaying: computed(() => state.value.isPlaying),
    bpm: computed(() => state.value.bpm),
    volume: computed(() => state.value.volume),
    currentBeat: computed(() => state.value.currentBeat)
  }
}