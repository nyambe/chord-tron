/**
 * TypeScript interfaces for the Drone Metronome System
 */

// Core metronome types
export interface MetronomeState {
  bpm: number
  isPlaying: boolean
  currentBeat: number
  beatsPerMeasure: number
  clickSound: ClickSoundType
  volume: number
  audible: boolean // Whether clicks are audible or silent
}

export interface DroneState {
  isPlaying: boolean
  currentTone: string
  volume: number
  waveform: WaveformType
  octave: number
  additionalTones: AdditionalTones
}

export interface ProgressionState {
  mode: ProgressionMode
  toneSelectionMode: ToneSelectionMode
  selectedTones: string[]
  currentToneIndex: number
  durationMinutes: number
  beatsPerTone: number
  shouldLoop: boolean
  startTime: number | null
  elapsedBeats: number
}

// Type enums
export type ProgressionMode = 'time' | 'beats'
export type ToneSelectionMode = 'manual' | 'circleOfFifths' | 'custom'
export type WaveformType = 'sine' | 'square' | 'sawtooth' | 'triangle'
export type ClickSoundType = 'click' | 'woodblock' | 'cowbell' | 'tick'

export interface AdditionalTones {
  octaveAbove: boolean
  fifthAbove: boolean
  octaveBelow: boolean
}

// Audio configuration
export interface AudioConfig {
  metronomeVolume: number
  droneVolume: number
  scheduleAheadTime: number // in seconds
  lookahead: number // in milliseconds
}

// Note frequency mapping
export const NOTE_FREQUENCIES: Record<string, number[]> = {
  'C': [16.35, 32.70, 65.41, 130.81, 261.63, 523.25, 1046.50, 2093.00, 4186.01],
  'C#': [17.32, 34.65, 69.30, 138.59, 277.18, 554.37, 1108.73, 2217.46, 4434.92],
  'Db': [17.32, 34.65, 69.30, 138.59, 277.18, 554.37, 1108.73, 2217.46, 4434.92],
  'D': [18.35, 36.71, 73.42, 146.83, 293.66, 587.33, 1174.66, 2349.32, 4698.63],
  'D#': [19.45, 38.89, 77.78, 155.56, 311.13, 622.25, 1244.51, 2489.02, 4978.03],
  'Eb': [19.45, 38.89, 77.78, 155.56, 311.13, 622.25, 1244.51, 2489.02, 4978.03],
  'E': [20.60, 41.20, 82.41, 164.81, 329.63, 659.25, 1318.51, 2637.02, 5274.04],
  'F': [21.83, 43.65, 87.31, 174.61, 349.23, 698.46, 1396.91, 2793.83, 5587.65],
  'F#': [23.12, 46.25, 92.50, 185.00, 369.99, 739.99, 1479.98, 2959.96, 5919.91],
  'Gb': [23.12, 46.25, 92.50, 185.00, 369.99, 739.99, 1479.98, 2959.96, 5919.91],
  'G': [24.50, 49.00, 98.00, 196.00, 392.00, 783.99, 1567.98, 3135.96, 6271.93],
  'G#': [25.96, 51.91, 103.83, 207.65, 415.30, 830.61, 1661.22, 3322.44, 6644.88],
  'Ab': [25.96, 51.91, 103.83, 207.65, 415.30, 830.61, 1661.22, 3322.44, 6644.88],
  'A': [27.50, 55.00, 110.00, 220.00, 440.00, 880.00, 1760.00, 3520.00, 7040.00],
  'A#': [29.14, 58.27, 116.54, 233.08, 466.16, 932.33, 1864.66, 3729.31, 7458.62],
  'Bb': [29.14, 58.27, 116.54, 233.08, 466.16, 932.33, 1864.66, 3729.31, 7458.62],
  'B': [30.87, 61.74, 123.47, 246.94, 493.88, 987.77, 1975.53, 3951.07, 7902.13]
}

// Circle of fifths progression
export const CIRCLE_OF_FIFTHS = [
  'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'
]

export const CIRCLE_OF_FOURTHS = [
  'C', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'F#', 'B', 'E', 'A', 'D', 'G'
]

// Jazz progression presets
export interface ProgressionPreset {
  name: string
  description: string
  tones: string[]
  category: 'jazz' | 'modal' | 'custom'
}

export const JAZZ_PRESETS: ProgressionPreset[] = [
  {
    name: 'Major ii-V-I',
    description: 'Classic major ii-V-I progression in C',
    tones: ['D', 'G', 'C'],
    category: 'jazz'
  },
  {
    name: 'Minor ii-V-i',
    description: 'Minor ii-V-i progression in C minor',
    tones: ['D', 'G', 'C'],
    category: 'jazz'
  },
  {
    name: 'Rhythm Changes A',
    description: 'A section of rhythm changes in Bb',
    tones: ['Bb', 'G', 'C', 'F'],
    category: 'jazz'
  },
  {
    name: 'Giant Steps',
    description: 'Coltrane changes cycle',
    tones: ['B', 'D', 'G', 'Bb', 'Eb', 'F#'],
    category: 'jazz'
  },
  {
    name: 'All Keys Major',
    description: 'Cycle through all 12 major keys',
    tones: CIRCLE_OF_FIFTHS,
    category: 'jazz'
  }
]

export const MODAL_PRESETS: ProgressionPreset[] = [
  {
    name: 'Dorian Mode',
    description: 'D Dorian drone',
    tones: ['D'],
    category: 'modal'
  },
  {
    name: 'Phrygian Mode',
    description: 'E Phrygian drone',
    tones: ['E'],
    category: 'modal'
  },
  {
    name: 'Lydian Mode',
    description: 'F Lydian drone',
    tones: ['F'],
    category: 'modal'
  },
  {
    name: 'Mixolydian Mode',
    description: 'G Mixolydian drone',
    tones: ['G'],
    category: 'modal'
  },
  {
    name: 'Aeolian Mode',
    description: 'A Aeolian drone',
    tones: ['A'],
    category: 'modal'
  },
  {
    name: 'Locrian Mode',
    description: 'B Locrian drone',
    tones: ['B'],
    category: 'modal'
  }
]

// Combined state for the entire metronome system
export interface DroneMetronomeState {
  metronome: MetronomeState
  drone: DroneState
  progression: ProgressionState
  audio: AudioConfig
}

// Time signature options
export interface TimeSignature {
  numerator: number
  denominator: number
  label: string
}

export const TIME_SIGNATURES: TimeSignature[] = [
  { numerator: 4, denominator: 4, label: '4/4' },
  { numerator: 3, denominator: 4, label: '3/4' },
  { numerator: 6, denominator: 8, label: '6/8' },
  { numerator: 5, denominator: 4, label: '5/4' },
  { numerator: 7, denominator: 8, label: '7/8' }
]

// BPM ranges
export const BPM_MIN = 40
export const BPM_MAX = 300
export const BPM_DEFAULT = 120

// Duration options (in minutes)
export const DURATION_OPTIONS = [1, 2, 5, 10, 15]

// Beat count options
export const BEATS_PER_TONE_OPTIONS = [4, 8, 16, 32, 48, 64]