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
  8: 'sixth_dim/fifth_aug',
  9: 'sixth',
  10: 'dominant',
  11: 'seventh'
};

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

// String combination presets
export const STRING_COMBINATIONS: StringCombination[] = [
  {
    id: 'high_strings',
    name: 'High Strings',
    strings: [1, 2, 3],
    description: 'High E, B, G strings'
  },
  {
    id: 'middle_strings',
    name: 'Middle Strings',
    strings: [2, 3, 4],
    description: 'B, G, D strings'
  },
  {
    id: 'low_middle_strings',
    name: 'Low Middle Strings',
    strings: [3, 4, 5],
    description: 'G, D, A strings'
  },
  {
    id: 'low_strings',
    name: 'Low Strings',
    strings: [4, 5, 6],
    description: 'D, A, Low E strings'
  },
  {
    id: 'outer_strings',
    name: 'Outer Strings',
    strings: [1, 3, 6],
    description: 'High E, G, Low E strings'
  },
  {
    id: 'inner_strings',
    name: 'Inner Strings',
    strings: [2, 4, 5],
    description: 'B, D, A strings'
  }
];

// Scale type labels for UI
export const SCALE_TYPE_LABELS: Record<ScaleType, string> = {
  major6: 'Major 6 Diminished',
  dominant7: 'Dominant 7 Diminished',
  minor6: 'Minor 6 Diminished',
  dominant7flat5: 'Dominant 7♭5 Diminished'
};