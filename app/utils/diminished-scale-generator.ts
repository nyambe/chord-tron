/**
 * DiminishedScaleGenerator - Core implementation of the diminished scale system
 * Implements the exact algorithm from the technical specification
 */

import type { 
  ScaleResult, 
  ScaleType, 
  ScaleDefinition,
  DiminishedChordVoicing,
  StringCombination,
  FretPosition
} from '~/types/diminished-scales';

import { 
  CHROMATIC_NOTES, 
  INTERVAL_NAMES, 
  SCALE_DEFINITIONS,
  STRING_COMBINATIONS
} from '~/types/diminished-scales';

export class DiminishedScaleGenerator {
  private chromaticNotes: string[] = CHROMATIC_NOTES;
  private intervalNames: Record<number, string> = INTERVAL_NAMES;
  private scaleDefinitions: Record<ScaleType, ScaleDefinition> = SCALE_DEFINITIONS;

  /**
   * Convert note name to semitone number
   */
  noteToSemitone(note: string): number {
    // Handle flats and sharps
    const cleanNote = note.replace(/♭/g, 'b').replace(/♯/g, '#');
    
    if (cleanNote.includes('b')) {
      const baseNote = cleanNote.replace('b', '');
      const semitone = this.chromaticNotes.indexOf(baseNote) - 1;
      return semitone < 0 ? semitone + 12 : semitone;
    }
    
    return this.chromaticNotes.indexOf(cleanNote);
  }

  /**
   * Convert semitone number to note name
   */
  semitoneToNote(semitone: number): string {
    return this.chromaticNotes[((semitone % 12) + 12) % 12];
  }

  /**
   * Get interval names for array of intervals
   */
  getIntervalNames(intervals: number[]): string[] {
    return intervals.map(interval => this.intervalNames[interval]);
  }

  /**
   * Generate a complete scale for given root and scale type
   */
  generateScale(root: string, scaleType: ScaleType): ScaleResult {
    const definition = this.scaleDefinitions[scaleType];
    if (!definition) {
      throw new Error(`Invalid scale type: ${scaleType}`);
    }

    const rootSemitone = this.noteToSemitone(root);
    if (rootSemitone === -1) {
      throw new Error(`Invalid root note: ${root}`);
    }
    
    // Generate all notes in the scale
    const notes = definition.completeScaleIntervals.map(interval => {
      const semitone = (rootSemitone + interval) % 12;
      return this.semitoneToNote(semitone);
    });
    
    // Extract primary chord (positions 0, 2, 4, 6 in the complete scale)
    const primaryChord = [notes[0], notes[2], notes[4], notes[6]];
    
    // Extract unrelated diminished chord (positions 1, 3, 5, 7 in the complete scale)
    const unrelatedDim = [notes[1], notes[3], notes[5], notes[7]];
    
    return {
      scaleName: `${root} ${definition.name}`,
      intervals: definition.completeScaleIntervals,
      intervalNames: this.getIntervalNames(definition.completeScaleIntervals),
      notes: notes,
      primaryChord: primaryChord,
      unrelatedDim: unrelatedDim
    };
  }

  /**
   * Generate all scale types for a given root
   */
  generateAllScales(root: string): Record<ScaleType, ScaleResult> {
    const result: Record<ScaleType, ScaleResult> = {} as Record<ScaleType, ScaleResult>;
    
    for (const scaleType of Object.keys(this.scaleDefinitions) as ScaleType[]) {
      result[scaleType] = this.generateScale(root, scaleType);
    }
    
    return result;
  }

  /**
   * Generate chord from any scale degree using note//skip pattern
   */
  generateChordFromScaleDegree(scale: ScaleResult, scaleDegree: number): string[] {
    if (scaleDegree < 1 || scaleDegree > 8) {
      throw new Error(`Scale degree must be between 1 and 8, got ${scaleDegree}`);
    }
    
    const startIndex = scaleDegree - 1;
    const chord: string[] = [];
    
    // Generate 4-note chord using note//skip pattern
    for (let i = 0; i < 4; i++) {
      const noteIndex = (startIndex + (i * 2)) % 8;
      chord.push(scale.notes[noteIndex]);
    }
    
    return chord;
  }

  /**
   * Generate basic guitar voicing for a chord on specified strings
   * This is a simplified implementation - real guitar voicing would be much more complex
   */
  generateBasicGuitarVoicing(
    chord: string[], 
    stringCombination: StringCombination,
    scaleDegree: number,
    voicingType: 'high' | 'low' = 'high'
  ): DiminishedChordVoicing {
    // Standard guitar tuning (high to low): E B G D A E
    const standardTuning = ['E', 'B', 'G', 'D', 'A', 'E'];
    
    const fretPositions: FretPosition[] = [];
    
    // Simple voicing algorithm - place chord notes on specified strings
    // This is a basic implementation that would need guitar-specific logic
    for (let i = 0; i < Math.min(chord.length, stringCombination.strings.length); i++) {
      const stringNumber = stringCombination.strings[i];
      const chordNote = chord[i];
      
      // Find fret position for this note on this string
      const openStringNote = standardTuning[stringNumber - 1];
      const openStringSemitone = this.noteToSemitone(openStringNote);
      const chordNoteSemitone = this.noteToSemitone(chordNote);
      
      let fret = (chordNoteSemitone - openStringSemitone + 12) % 12;
      
      // Adjust for practical fret range (0-12)
      if (fret > 12) {
        fret = fret - 12;
      }
      
      fretPositions.push({
        string: stringNumber,
        fret: fret,
        note: chordNote,
        scaleDegree: scaleDegree
      });
    }
    
    return {
      notes: chord,
      fretPositions: fretPositions,
      stringCombination: stringCombination,
      chordFromScaleDegree: scaleDegree,
      voicingType: voicingType
    };
  }

  /**
   * Generate all chord voicings for a scale
   */
  generateAllChordVoicings(
    scale: ScaleResult, 
    stringCombination: StringCombination,
    voicingType: 'high' | 'low' = 'high'
  ): DiminishedChordVoicing[] {
    const voicings: DiminishedChordVoicing[] = [];
    
    // Generate chord from each scale degree (1-8)
    for (let scaleDegree = 1; scaleDegree <= 8; scaleDegree++) {
      const chord = this.generateChordFromScaleDegree(scale, scaleDegree);
      const voicing = this.generateBasicGuitarVoicing(chord, stringCombination, scaleDegree, voicingType);
      voicings.push(voicing);
    }
    
    return voicings;
  }

  /**
   * Get available scale types
   */
  getAvailableScaleTypes(): ScaleType[] {
    return Object.keys(this.scaleDefinitions) as ScaleType[];
  }

  /**
   * Validate note name
   */
  validateNote(note: string): boolean {
    return this.noteToSemitone(note) !== -1;
  }

  /**
   * Get available string combinations
   */
  getStringCombinations(): StringCombination[] {
    return STRING_COMBINATIONS;
  }

  /**
   * Transpose scale by semitones
   */
  transposeScale(scale: ScaleResult, semitones: number): ScaleResult {
    const newNotes = scale.notes.map(note => {
      const semitone = this.noteToSemitone(note);
      return this.semitoneToNote(semitone + semitones);
    });
    
    const newPrimaryChord = scale.primaryChord.map(note => {
      const semitone = this.noteToSemitone(note);
      return this.semitoneToNote(semitone + semitones);
    });
    
    const newUnrelatedDim = scale.unrelatedDim.map(note => {
      const semitone = this.noteToSemitone(note);
      return this.semitoneToNote(semitone + semitones);
    });
    
    return {
      ...scale,
      notes: newNotes,
      primaryChord: newPrimaryChord,
      unrelatedDim: newUnrelatedDim,
      scaleName: `${newNotes[0]} ${scale.scaleName.split(' ').slice(1).join(' ')}`
    };
  }
}