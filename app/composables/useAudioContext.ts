/**
 * Composable for managing Web Audio API context
 * Provides shared audio context across the application
 */

export const useAudioContext = () => {
  const audioContext = useState<AudioContext | null>('audioContext', () => null)
  const isAudioContextInitialized = useState<boolean>('audioContextInitialized', () => false)

  const initializeAudioContext = async (): Promise<AudioContext> => {
    if (audioContext.value && audioContext.value.state !== 'closed') {
      // Resume if suspended (browser autoplay policy)
      if (audioContext.value.state === 'suspended') {
        await audioContext.value.resume()
      }
      return audioContext.value
    }

    // Create new audio context
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioContextClass) {
      throw new Error('Web Audio API is not supported in this browser')
    }

    audioContext.value = new AudioContextClass()
    isAudioContextInitialized.value = true

    // Handle browser autoplay policies
    if (audioContext.value.state === 'suspended') {
      const resumeAudio = async () => {
        await audioContext.value?.resume()
        document.removeEventListener('click', resumeAudio)
        document.removeEventListener('touchstart', resumeAudio)
      }

      document.addEventListener('click', resumeAudio)
      document.addEventListener('touchstart', resumeAudio)
    }

    return audioContext.value
  }

  const getAudioContext = (): AudioContext | null => {
    return audioContext.value
  }

  const suspendAudioContext = async () => {
    if (audioContext.value && audioContext.value.state === 'running') {
      await audioContext.value.suspend()
    }
  }

  const resumeAudioContext = async () => {
    if (audioContext.value && audioContext.value.state === 'suspended') {
      await audioContext.value.resume()
    }
  }

  const closeAudioContext = async () => {
    if (audioContext.value) {
      await audioContext.value.close()
      audioContext.value = null
      isAudioContextInitialized.value = false
    }
  }

  // Create a gain node for master volume control
  const createGainNode = (volume: number = 1.0): GainNode | null => {
    if (!audioContext.value) return null

    const gainNode = audioContext.value.createGain()
    gainNode.gain.value = volume
    gainNode.connect(audioContext.value.destination)
    return gainNode
  }

  // Create an oscillator node
  const createOscillator = (
    frequency: number,
    type: OscillatorType = 'sine'
  ): OscillatorNode | null => {
    if (!audioContext.value) return null

    const oscillator = audioContext.value.createOscillator()
    oscillator.type = type
    oscillator.frequency.value = frequency
    return oscillator
  }

  // Schedule a click sound for metronome
  const scheduleClick = (
    time: number,
    frequency: number = 1000,
    duration: number = 0.05,
    volume: number = 0.5
  ) => {
    if (!audioContext.value) return

    const oscillator = audioContext.value.createOscillator()
    const gainNode = audioContext.value.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.value.destination)

    oscillator.frequency.value = frequency
    gainNode.gain.value = volume

    // Envelope for click sound
    gainNode.gain.exponentialRampToValueAtTime(0.01, time + duration)

    oscillator.start(time)
    oscillator.stop(time + duration)
  }

  // Get current audio time
  const getCurrentTime = (): number => {
    return audioContext.value?.currentTime || 0
  }

  // Clean up on unmount (only if in component context)
  if (process.client && getCurrentInstance()) {
    onUnmounted(() => {
      closeAudioContext()
    })
  }

  return {
    audioContext: readonly(audioContext),
    isAudioContextInitialized: readonly(isAudioContextInitialized),
    initializeAudioContext,
    getAudioContext,
    suspendAudioContext,
    resumeAudioContext,
    closeAudioContext,
    createGainNode,
    createOscillator,
    scheduleClick,
    getCurrentTime
  }
}