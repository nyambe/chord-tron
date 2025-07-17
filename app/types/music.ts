/**
 * Core music theory types for Chord-Tron application
 * Based on the unique note//skip note construction methodology
 */

// Basic note representation
export interface Note {
  name: string // e.g., 'C', 'D', 'E', 'F', 'G', 'Ab', 'A', 'B'
  octave?: number // Optional octave specification
}

// Scale context for chord construction
export interface ScaleContext {
  notes: Note[] // Ordered scale tones
  startingDegree: number // Which degree to start chord construction (1-based)
  chordLength: number // How many notes to extract (default 4)
  name?: string // Optional scale name
}

// Diatonic chord constructed from scale using note//skip pattern
export interface DiatonicChord {
  baseNotes: Note[] // Full note//skip construction
  scaleDegrees: number[] // Positions in scale (1-based)
  startingDegree: number // Root scale degree
  scaleContext: ScaleContext // Original scale used
  derivedObjects: {
    shells: HarmonicObject[]
    triads: HarmonicObject[]
    dyads: HarmonicObject[]
  }
}

// Harmonic object representing subsets and inversions of base chord
export interface HarmonicObject {
  notes: Note[]
  structuralPositions: number[] // Positions within base chord (1-based)
  scaleDegrees: number[] // Original scale degrees
  type: HarmonicObjectType
  inversion: number // 0 = root position, 1 = first inversion, etc.
  bassNote: Note // Lowest note in the voicing
}

// Types of harmonic objects
export type HarmonicObjectType = 'base' | 'shell' | 'triad' | 'dyad'

// Elevator study system levels
export interface VoicingLevel {
  level: number // 0-8
  name: string
  description: string
  constructionRule: string
}

// Specific voicing for guitar implementation
export interface GuitarVoicing {
  harmonicObject: HarmonicObject
  level: VoicingLevel
  fretPositions: FretPosition[]
  targetString?: number // String where specific note should be placed
  voicingMode: 'high' | 'low' // High-voicing (melody on top) or low-voicing (bass foundation)
}

// Guitar fret position
export interface FretPosition {
  string: number // 1-6, where 1 is high E
  fret: number // 0 = open, X = muted
  note: Note
  scaleDegree: number
  structuralPosition: number // Position within the harmonic object
}

// Shell extraction patterns
export interface ShellPattern {
  positions: number[] // Which positions from base chord to extract
  name: string // Description of the pattern
  priority: number // Ranking for pattern selection
}

// API request/response types
export interface ChordGenerationRequest {
  scale: string[] // Array of note names
  startingDegree: number
  chordLength?: number
}

export interface ChordGenerationResponse {
  success: boolean
  chord: DiatonicChord
  error?: string
}

export interface ElevatorVoicingRequest {
  chord: DiatonicChord
  level: number
  targetString?: number
  voicingMode?: 'high' | 'low'
}

export interface ElevatorVoicingResponse {
  success: boolean
  voicings: GuitarVoicing[]
  error?: string
}

// Scale processing request/response
export interface ScaleProcessingRequest {
  notes: string[]
  scaleName?: string
}

export interface ScaleProcessingResponse {
  success: boolean
  scaleContext: ScaleContext
  error?: string
}

// Constants for the elevator study system
export const ELEVATOR_LEVELS: VoicingLevel[] = [
  {
    level: 0,
    name: 'Single Note',
    description: 'Isolate any scale degree on a specific string',
    constructionRule: 'Single note placement on target string'
  },
  {
    level: 1,
    name: 'Thirds',
    description: 'Pair each scale degree with its diatonic third above',
    constructionRule: 'Root + 3rd position from base chord'
  },
  {
    level: 2,
    name: 'Triads',
    description: 'Standard 1-3-5 from the diatonic chord',
    constructionRule: 'First three notes of base chord construction'
  },
  {
    level: 3,
    name: 'Shells',
    description: '3-note shell subsets of base chord',
    constructionRule: 'Positions [1,3,4] or [1,2,4] from base chord'
  },
  {
    level: 4,
    name: 'Octave',
    description: 'Single note plus its octave',
    constructionRule: 'Root note + same note one octave higher/lower'
  },
  {
    level: 5,
    name: 'Drop 2',
    description: 'Revoicing by dropping the second-highest note an octave',
    constructionRule: 'Take base chord, move 2nd note down one octave'
  },
  {
    level: 6,
    name: 'Drop 3',
    description: 'Revoicing by dropping the third-highest note an octave',
    constructionRule: 'Take base chord, move 3rd note down one octave'
  },
  {
    level: 7,
    name: 'Drop 2 & 4',
    description: 'Combined revoicing pattern',
    constructionRule: 'Drop both 2nd and 4th notes of base chord an octave'
  },
  {
    level: 8,
    name: 'Double Octaves',
    description: 'Two-note voicing with octave doubling on multiple voices',
    constructionRule: 'Select two chord tones, double each at octave'
  }
]

// Shell extraction patterns
export const SHELL_PATTERNS: ShellPattern[] = [
  {
    positions: [1, 3, 4],
    name: 'Standard Shell',
    priority: 1
  },
  {
    positions: [1, 2, 4],
    name: 'Alternate Shell',
    priority: 2
  }
]