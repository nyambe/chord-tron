/**
 * TypeScript interfaces for the Diminished Scale System
 * Based on the 4-scale diminished system with interleaved primary and unrelated diminished chords
 */

// Core data structures
export interface ScaleResult {
  scaleName: string;
  intervals: number[];
  intervalNames: string[];
  notes: string[];
  primaryChord: string[];
  unrelatedDim: string[];
}

export interface ScaleDefinition {
  name: string;
  primaryChordIntervals: number[];
  completeScaleIntervals: number[];
}

// Available scale types
export type ScaleType = 'major6' | 'dominant7' | 'minor6' | 'dominant7flat5';

// Guitar string combinations
export interface StringCombination {
  id: string;
  name: string;
  strings: number[]; // Array of string numbers (1-6)
  description: string;
}

// Guitar chord voicing for diminished scale system
export interface DiminishedChordVoicing {
  notes: string[];
  fretPositions: FretPosition[];
  stringCombination: StringCombination;
  chordFromScaleDegree: number; // Which scale degree this chord is built from (1-8)
  voicingType: 'high' | 'low';
}

// Guitar fret position
export interface FretPosition {
  string: number; // 1-6, where 1 is high E
  fret: number; // 0 = open, -1 = muted
  note: string;
  scaleDegree: number; // Position in the 8-note scale
}

// API request/response types
export interface DiminishedScaleRequest {
  root: string;
  scaleType: ScaleType;
  stringCombination?: StringCombination;
}

export interface DiminishedScaleResponse {
  success: boolean;
  scale: ScaleResult;
  chords: DiminishedChordVoicing[];
  error?: string;
}

export interface ChordSelectionRequest {
  scale: ScaleResult;
  scaleDegree: number; // Which note of the scale to build chord from (1-8)
  stringCombination: StringCombination;
}

export interface ChordSelectionResponse {
  success: boolean;
  chord: DiminishedChordVoicing;
  error?: string;
}

// Elevator System Types
export interface ElevatorLevel {
  levelNumber: number;
  levelName: string;
  pattern: string;
  notes: string[];
  intervals: number[][];
  description: string;
  intervalNames: string[][]; // Interval names for each chord
}

export interface ElevatorResult {
  scaleName: string;
  rootNote: string;
  scaleNotes: string[];
  scaleIntervals: number[];
  scaleIntervalNames: string[];
  levels: ElevatorLevel[];
}

export interface ElevatorRequest {
  root: string;
  scaleType: ScaleType;
  targetString?: number; // 1, 2, or 3
}

export interface ElevatorResponse {
  success: boolean;
  elevator: ElevatorResult;
  error?: string;
}

// Constants
export const CHROMATIC_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const INTERVAL_NAMES = {
  0: 'root',
  1: 'minor_second',
  2: 'second',
  3: 'minor_third',
  4: 'third',
  5: 'fourth',
  6: 'fifth_dim',
  7: 'fifth',
  8: 'sixth_dim',
  9: 'sixth',
  10: 'dominant',
  11: 'seventh'
};

export const INTERVAL_NOTATION = {
  0: 'R',
  1: 'm2',
  2: '2',
  3: 'm3',
  4: '3',
  5: '4',
  6: 'b5',
  7: '5',
  8: 'b6',
  9: '6',
  10: 'b7',
  11: '7',
}

export const UNRELATED_DIM_INTERVALS = [2, 5, 8, 11]; // second, fourth, sixth_dim, seventh

export const SCALE_DEFINITIONS: Record<ScaleType, ScaleDefinition> = {
  major6: {
    name: 'Major 6 Diminished',
    primaryChordIntervals: [0, 4, 7, 9],
    completeScaleIntervals: [0, 2, 4, 5, 7, 8, 9, 11]
  },
  dominant7: {
    name: 'Dominant 7 Diminished',
    primaryChordIntervals: [0, 4, 7, 10],
    completeScaleIntervals: [0, 2, 4, 5, 7, 8, 10, 11]
  },
  minor6: {
    name: 'Minor 6 Diminished',
    primaryChordIntervals: [0, 3, 7, 9],
    completeScaleIntervals: [0, 2, 3, 5, 7, 8, 9, 11]
  },
  dominant7flat5: {
    name: 'Dominant 7♭5 Diminished',
    primaryChordIntervals: [0, 4, 6, 10],
    completeScaleIntervals: [0, 2, 4, 5, 6, 8, 10, 11]
  }
};

// Simplified string selection - just strings 1, 2, 3
export const STRING_COMBINATIONS: StringCombination[] = [
  {
    id: 'string_1',
    name: 'String 1',
    strings: [1],
    description: 'High E string'
  },
  {
    id: 'string_2',
    name: 'String 2',
    strings: [2],
    description: 'B string'
  },
  {
    id: 'string_3',
    name: 'String 3',
    strings: [3],
    description: 'G string'
  }
];

// Scale type labels for UI
export const SCALE_TYPE_LABELS: Record<ScaleType, string> = {
  major6: 'Major 6 Diminished',
  dominant7: 'Dominant 7 Diminished',
  minor6: 'Minor 6 Diminished',
  dominant7flat5: 'Dominant 7♭5 Diminished'
};