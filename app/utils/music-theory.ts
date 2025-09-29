/**
 * Music theory utility functions
 * Helper functions for note manipulation and frequency calculations
 */

import { NOTE_FREQUENCIES, CIRCLE_OF_FIFTHS } from '~/types/metronome'

/**
 * Get the frequency for a specific note and octave
 */
export const getNoteFrequency = (note: string, octave: number = 4): number => {
  const frequencies = NOTE_FREQUENCIES[note]
  if (!frequencies) {
    console.warn(`No frequency mapping for note: ${note}`)
    return 440 // Default to A4
  }

  // Clamp octave to valid range
  const validOctave = Math.max(0, Math.min(8, octave))
  return frequencies[validOctave] || 440
}

/**
 * Calculate frequency for an interval from a base frequency
 */
export const getIntervalFrequency = (baseFrequency: number, semitones: number): number => {
  return baseFrequency * Math.pow(2, semitones / 12)
}

/**
 * Get the next note in the circle of fifths
 */
export const getNextInCircle = (currentNote: string): string => {
  const index = CIRCLE_OF_FIFTHS.indexOf(currentNote)
  if (index === -1) return CIRCLE_OF_FIFTHS[0]
  return CIRCLE_OF_FIFTHS[(index + 1) % 12]
}

/**
 * Get the previous note in the circle of fifths
 */
export const getPreviousInCircle = (currentNote: string): string => {
  const index = CIRCLE_OF_FIFTHS.indexOf(currentNote)
  if (index === -1) return CIRCLE_OF_FIFTHS[11]
  return CIRCLE_OF_FIFTHS[(index - 1 + 12) % 12]
}

/**
 * Convert note to MIDI note number
 */
export const noteToMidi = (note: string, octave: number = 4): number => {
  const noteMap: Record<string, number> = {
    'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3,
    'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8,
    'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11
  }

  const semitone = noteMap[note]
  if (semitone === undefined) return 60 // Default to middle C

  return 12 * (octave + 1) + semitone
}

/**
 * Convert MIDI note number to frequency
 */
export const midiToFrequency = (midiNote: number): number => {
  return 440 * Math.pow(2, (midiNote - 69) / 12)
}

/**
 * Format time in mm:ss format
 */
export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

/**
 * Calculate BPM from tap intervals
 */
export const calculateBpmFromTaps = (tapTimes: number[]): number | null => {
  if (tapTimes.length < 2) return null

  const intervals: number[] = []
  for (let i = 1; i < tapTimes.length; i++) {
    intervals.push(tapTimes[i] - tapTimes[i - 1])
  }

  const averageInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length
  return Math.round(60000 / averageInterval)
}

/**
 * Get all available notes for selection
 */
export const getAllNotes = (): string[] => {
  return ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
}

/**
 * Normalize note name (handle enharmonic equivalents)
 */
export const normalizeNote = (note: string): string => {
  const enharmonics: Record<string, string> = {
    'Db': 'C#',
    'D#': 'Eb',
    'Gb': 'F#',
    'G#': 'Ab',
    'A#': 'Bb'
  }

  return enharmonics[note] || note
}

/**
 * Check if a note is natural (not sharp or flat)
 */
export const isNaturalNote = (note: string): boolean => {
  return !note.includes('#') && !note.includes('b')
}

/**
 * Get interval name from semitones
 */
export const getIntervalName = (semitones: number): string => {
  const intervalNames = [
    'Unison',
    'Minor 2nd',
    'Major 2nd',
    'Minor 3rd',
    'Major 3rd',
    'Perfect 4th',
    'Tritone',
    'Perfect 5th',
    'Minor 6th',
    'Major 6th',
    'Minor 7th',
    'Major 7th',
    'Octave'
  ]

  const normalized = ((semitones % 12) + 12) % 12
  return intervalNames[normalized] || `+${semitones} semitones`
}

/**
 * Transpose a note by a given interval
 */
export const transposeNote = (note: string, semitones: number): string => {
  const notes = getAllNotes()
  const currentIndex = notes.findIndex(n => normalizeNote(n) === normalizeNote(note))

  if (currentIndex === -1) return note

  const newIndex = (currentIndex + semitones + 1200) % 12 // Add large number to handle negative values
  return notes[newIndex]
}