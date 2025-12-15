/**
 * Composable for drone tone generation using Web Audio API
 * Provides continuous tone with smooth transitions
 */

import type { DroneState, WaveformType, AdditionalTones } from '~/types/metronome'
import { NOTE_FREQUENCIES } from '~/types/metronome'

interface ActiveOscillator {
  oscillator: OscillatorNode
  gainNode: GainNode
  frequency: number
}

export const useDrone = () => {
  const { getAudioContext, createOscillator, createGainNode } = useAudioContext()

  // State management
  const state = useState<DroneState>('droneState', () => ({
    isPlaying: false,
    currentTone: 'A',
    volume: 0.1, // 10% volume
    waveform: 'sine' as WaveformType,
    octave: 4,
    additionalTones: {
      octaveAbove: false,
      fifthAbove: false,
      octaveBelow: false
    }
  }))

  // Active oscillators
  const activeOscillators = ref<Map<string, ActiveOscillator>>(new Map())

  // Get frequency for a note
  const getNoteFrequency = (note: string, octave: number): number => {
    const frequencies = NOTE_FREQUENCIES[note]
    if (!frequencies) {
      console.warn(`No frequency mapping for note: ${note}`)
      return 440 // Default to A4
    }
    return frequencies[octave] || 440
  }

  // Calculate interval frequency
  const getIntervalFrequency = (baseFrequency: number, semitones: number): number => {
    return baseFrequency * Math.pow(2, semitones / 12)
  }

  // Create and start an oscillator
  const createDroneOscillator = (
    frequency: number,
    id: string,
    fadeIn: boolean = true
  ): ActiveOscillator | null => {
    const audioContext = getAudioContext()
    if (!audioContext) return null

    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.type = state.value.waveform
    oscillator.frequency.value = frequency
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    // Set initial gain
    if (fadeIn) {
      gainNode.gain.value = 0
      gainNode.gain.linearRampToValueAtTime(
        state.value.volume,
        audioContext.currentTime + 0.2
      )
    } else {
      gainNode.gain.value = state.value.volume
    }

    oscillator.start()

    return { oscillator, gainNode, frequency }
  }

  // Stop an oscillator with fade out
  const stopOscillator = async (id: string) => {
    const audioContext = getAudioContext()
    if (!audioContext) return

    const activeOsc = activeOscillators.value.get(id)
    if (activeOsc) {
      // Fade out
      activeOsc.gainNode.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.2
      )

      // Stop after fade
      setTimeout(() => {
        activeOsc.oscillator.stop()
        activeOsc.oscillator.disconnect()
        activeOsc.gainNode.disconnect()
        activeOscillators.value.delete(id)
      }, 200)
    }
  }

  // Start the drone
  const start = async () => {
    const audioContext = getAudioContext()
    if (!audioContext) {
      console.error('Audio context not initialized')
      return
    }

    if (state.value.isPlaying) return

    const baseFrequency = getNoteFrequency(state.value.currentTone, state.value.octave)

    // Create main oscillator
    const mainOsc = createDroneOscillator(baseFrequency, 'main')
    if (mainOsc) {
      activeOscillators.value.set('main', mainOsc)
    }

    // Create additional tones if enabled
    if (state.value.additionalTones.octaveAbove) {
      const octaveAboveOsc = createDroneOscillator(baseFrequency * 2, 'octaveAbove')
      if (octaveAboveOsc) {
        activeOscillators.value.set('octaveAbove', octaveAboveOsc)
      }
    }

    if (state.value.additionalTones.fifthAbove) {
      const fifthFrequency = getIntervalFrequency(baseFrequency, 7) // Perfect fifth = 7 semitones
      const fifthOsc = createDroneOscillator(fifthFrequency, 'fifthAbove')
      if (fifthOsc) {
        activeOscillators.value.set('fifthAbove', fifthOsc)
      }
    }

    if (state.value.additionalTones.octaveBelow) {
      const octaveBelowOsc = createDroneOscillator(baseFrequency / 2, 'octaveBelow')
      if (octaveBelowOsc) {
        activeOscillators.value.set('octaveBelow', octaveBelowOsc)
      }
    }

    state.value.isPlaying = true
  }

  // Stop the drone
  const stop = async () => {
    if (!state.value.isPlaying) return

    // Stop all oscillators
    for (const [id] of activeOscillators.value) {
      await stopOscillator(id)
    }

    state.value.isPlaying = false
  }

  // Toggle play/pause
  const toggle = async () => {
    if (state.value.isPlaying) {
      await stop()
    } else {
      await start()
    }
  }

  // Change the drone tone (smooth transition)
  const changeTone = async (newTone: string) => {
    const audioContext = getAudioContext()
    if (!audioContext) return

    const oldTone = state.value.currentTone
    state.value.currentTone = newTone

    if (!state.value.isPlaying) return

    const newFrequency = getNoteFrequency(newTone, state.value.octave)

    // Smooth frequency transition for all active oscillators
    const mainOsc = activeOscillators.value.get('main')
    if (mainOsc) {
      mainOsc.oscillator.frequency.exponentialRampToValueAtTime(
        newFrequency,
        audioContext.currentTime + 0.5
      )
      mainOsc.frequency = newFrequency
    }

    // Update additional tones
    if (state.value.additionalTones.octaveAbove) {
      const octaveOsc = activeOscillators.value.get('octaveAbove')
      if (octaveOsc) {
        octaveOsc.oscillator.frequency.exponentialRampToValueAtTime(
          newFrequency * 2,
          audioContext.currentTime + 0.5
        )
      }
    }

    if (state.value.additionalTones.fifthAbove) {
      const fifthOsc = activeOscillators.value.get('fifthAbove')
      if (fifthOsc) {
        const fifthFrequency = getIntervalFrequency(newFrequency, 7)
        fifthOsc.oscillator.frequency.exponentialRampToValueAtTime(
          fifthFrequency,
          audioContext.currentTime + 0.5
        )
      }
    }

    if (state.value.additionalTones.octaveBelow) {
      const octaveBelowOsc = activeOscillators.value.get('octaveBelow')
      if (octaveBelowOsc) {
        octaveBelowOsc.oscillator.frequency.exponentialRampToValueAtTime(
          newFrequency / 2,
          audioContext.currentTime + 0.5
        )
      }
    }
  }

  // Set volume
  const setVolume = (volume: number) => {
    const audioContext = getAudioContext()
    if (!audioContext) return

    const validVolume = Math.max(0, Math.min(1, volume))
    state.value.volume = validVolume

    // Update all active oscillator volumes
    for (const [_, activeOsc] of activeOscillators.value) {
      activeOsc.gainNode.gain.linearRampToValueAtTime(
        validVolume,
        audioContext.currentTime + 0.1
      )
    }
  }

  // Set waveform
  const setWaveform = (waveform: WaveformType) => {
    state.value.waveform = waveform

    // Update all active oscillators
    for (const [_, activeOsc] of activeOscillators.value) {
      activeOsc.oscillator.type = waveform
    }
  }

  // Set octave
  const setOctave = (octave: number) => {
    const validOctave = Math.max(0, Math.min(8, octave))
    state.value.octave = validOctave

    if (state.value.isPlaying) {
      changeTone(state.value.currentTone) // Re-apply current tone with new octave
    }
  }

  // Toggle additional tones
  const toggleAdditionalTone = async (tone: keyof AdditionalTones) => {
    const audioContext = getAudioContext()
    if (!audioContext) return

    state.value.additionalTones[tone] = !state.value.additionalTones[tone]

    if (!state.value.isPlaying) return

    const baseFrequency = getNoteFrequency(state.value.currentTone, state.value.octave)

    if (tone === 'octaveAbove') {
      if (state.value.additionalTones.octaveAbove) {
        const osc = createDroneOscillator(baseFrequency * 2, 'octaveAbove')
        if (osc) activeOscillators.value.set('octaveAbove', osc)
      } else {
        await stopOscillator('octaveAbove')
      }
    }

    if (tone === 'fifthAbove') {
      if (state.value.additionalTones.fifthAbove) {
        const fifthFrequency = getIntervalFrequency(baseFrequency, 7)
        const osc = createDroneOscillator(fifthFrequency, 'fifthAbove')
        if (osc) activeOscillators.value.set('fifthAbove', osc)
      } else {
        await stopOscillator('fifthAbove')
      }
    }

    if (tone === 'octaveBelow') {
      if (state.value.additionalTones.octaveBelow) {
        const osc = createDroneOscillator(baseFrequency / 2, 'octaveBelow')
        if (osc) activeOscillators.value.set('octaveBelow', osc)
      } else {
        await stopOscillator('octaveBelow')
      }
    }
  }

  // Cleanup on unmount (only if in component context)
  if (process.client && getCurrentInstance()) {
    onUnmounted(() => {
      stop()
    })
  }

  return {
    // State
    state: readonly(state),

    // Controls
    start,
    stop,
    toggle,

    // Setters
    changeTone,
    setVolume,
    setWaveform,
    setOctave,
    toggleAdditionalTone,

    // Computed values
    isPlaying: computed(() => state.value.isPlaying),
    currentTone: computed(() => state.value.currentTone),
    volume: computed(() => state.value.volume),
    waveform: computed(() => state.value.waveform),
    octave: computed(() => state.value.octave)
  }
}